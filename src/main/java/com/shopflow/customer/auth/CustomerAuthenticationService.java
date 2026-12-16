package com.shopflow.customer.auth;

import com.shopflow.common.exception.InvalidCredentialsException;
import com.shopflow.customer.dto.CustomerLoginRequest;
import com.shopflow.customer.dto.CustomerLoginResponse;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.repository.CustomerRepository;
import com.shopflow.security.JwtTokenService;
import java.util.Locale;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class CustomerAuthenticationService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    public CustomerAuthenticationService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
    }

    public CustomerLoginResponse login(CustomerLoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        Customer customer = customerRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(InvalidCredentialsException::new);

        if (customer.getStatus() != AccountStatus.ACTIVE
                || !passwordEncoder.matches(request.getPassword(), customer.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }

        JwtTokenService.IssuedToken token = jwtTokenService.issue(customer.getId().toString(), customer.getEmail());
        return CustomerLoginResponse.builder()
                .accessToken(token.value())
                .tokenType("Bearer")
                .expiresIn(token.expiresInSeconds())
                .build();
    }
    }
}
