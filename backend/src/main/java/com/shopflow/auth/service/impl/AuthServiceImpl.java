package com.shopflow.auth.service.impl;

import com.shopflow.auth.dto.AuthenticatedUserResponse;
import com.shopflow.auth.dto.LoginRequest;
import com.shopflow.auth.dto.TokenResponse;
import com.shopflow.auth.service.AuthService;
import com.shopflow.common.exception.AccountNotActiveException;
import com.shopflow.common.exception.InvalidCredentialsException;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.repository.CustomerRepository;
import com.shopflow.security.JwtTokenProvider;
import com.shopflow.security.JwtTokenValidator;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);

    // Used on unknown-email logins so BCrypt work is performed consistently, reducing timing leaks.
    private static final String DUMMY_BCRYPT_HASH =
            "$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG";

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthServiceImpl(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Override
    public TokenResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);

        Customer customer = customerRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> {
                    passwordEncoder.matches(request.password(), DUMMY_BCRYPT_HASH);
                    log.warn("Login failed: invalid credentials");
                    return new InvalidCredentialsException("Invalid email or password");
                });

        if (!passwordEncoder.matches(request.password(), customer.getPasswordHash())) {
            log.warn("Login failed: invalid credentials");
            throw new InvalidCredentialsException("Invalid email or password");
        }

        // Check status only after password verification so unauthenticated callers cannot probe account states.
        if (customer.getStatus() != AccountStatus.ACTIVE) {
            log.warn("Login rejected: account status {}", customer.getStatus());
            throw new AccountNotActiveException("Account is not active");
        }

        String token = jwtTokenProvider.generateToken(customer);
        return new TokenResponse(token, "Bearer", jwtTokenProvider.getExpirationSeconds());
    }

    @Override
    public AuthenticatedUserResponse getCurrentUser(JwtTokenValidator.ValidatedTokenClaims principal) {
        if (principal == null) {
            throw new AccessDeniedException("Missing authenticated principal");
        }
        return new AuthenticatedUserResponse(principal.customerId(), principal.email(), principal.role());
    }
}
