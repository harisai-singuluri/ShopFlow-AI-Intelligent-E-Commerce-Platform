package com.shopflow.auth.service.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.shopflow.auth.dto.AuthenticatedUserResponse;
import com.shopflow.auth.dto.LoginRequest;
import com.shopflow.auth.dto.TokenResponse;
import com.shopflow.common.exception.AccountNotActiveException;
import com.shopflow.common.exception.InvalidCredentialsException;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.model.Role;
import com.shopflow.customer.repository.CustomerRepository;
import com.shopflow.security.JwtTokenProvider;
import com.shopflow.security.JwtTokenValidator;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void login_validActiveCustomer_returnsBearerToken() {
        UUID id = UUID.randomUUID();
        Customer customer = Customer.builder()
                .id(id)
                .email("user@shopflow.dev")
                .passwordHash("$2a$10$hash")
                .status(AccountStatus.ACTIVE)
                .role(Role.ROLE_CUSTOMER)
                .build();

        when(customerRepository.findByEmailIgnoreCase("user@shopflow.dev")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("Secret123!", "$2a$10$hash")).thenReturn(true);
        when(jwtTokenProvider.generateToken(customer)).thenReturn("jwt-token");
        when(jwtTokenProvider.getExpirationSeconds()).thenReturn(3600L);

        TokenResponse response = authService.login(new LoginRequest("  USER@shopflow.dev  ", "Secret123!"));

        assertEquals("Bearer", response.tokenType());
        assertEquals("jwt-token", response.accessToken());
        assertEquals(3600L, response.expiresInSeconds());
        verify(passwordEncoder).matches("Secret123!", "$2a$10$hash");
    }

    @Test
    void login_unknownEmail_performsDummyCheckAndThrowsInvalidCredentials() {
        when(customerRepository.findByEmailIgnoreCase("ghost@shopflow.dev")).thenReturn(Optional.empty());
        when(passwordEncoder.matches(eq("Secret123!"), anyString())).thenReturn(false);

        assertThrows(InvalidCredentialsException.class,
                () -> authService.login(new LoginRequest("ghost@shopflow.dev", "Secret123!")));
        verify(passwordEncoder).matches(eq("Secret123!"), anyString());
        verify(jwtTokenProvider, never()).generateToken(org.mockito.ArgumentMatchers.any());
    }

    @Test
    void login_suspendedAccountWithValidPassword_throwsAccountNotActive() {
        Customer customer = Customer.builder()
                .id(UUID.randomUUID())
                .email("user@shopflow.dev")
                .passwordHash("$2a$10$hash")
                .status(AccountStatus.SUSPENDED)
                .role(Role.ROLE_CUSTOMER)
                .build();

        when(customerRepository.findByEmailIgnoreCase("user@shopflow.dev")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("Secret123!", "$2a$10$hash")).thenReturn(true);

        assertThrows(AccountNotActiveException.class,
                () -> authService.login(new LoginRequest("user@shopflow.dev", "Secret123!")));
        verify(jwtTokenProvider, never()).generateToken(customer);
    }

    @Test
    void login_inactiveAccountWithValidPassword_throwsAccountNotActive() {
        Customer customer = Customer.builder()
                .id(UUID.randomUUID())
                .email("user@shopflow.dev")
                .passwordHash("$2a$10$hash")
                .status(AccountStatus.INACTIVE)
                .role(Role.ROLE_CUSTOMER)
                .build();

        when(customerRepository.findByEmailIgnoreCase("user@shopflow.dev")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("Secret123!", "$2a$10$hash")).thenReturn(true);

        assertThrows(AccountNotActiveException.class,
                () -> authService.login(new LoginRequest("user@shopflow.dev", "Secret123!")));
    }

    @Test
    void login_suspendedAccountWithWrongPassword_throwsInvalidCredentialsWithoutLeakingStatus() {
        Customer customer = Customer.builder()
                .id(UUID.randomUUID())
                .email("user@shopflow.dev")
                .passwordHash("$2a$10$hash")
                .status(AccountStatus.SUSPENDED)
                .role(Role.ROLE_CUSTOMER)
                .build();

        when(customerRepository.findByEmailIgnoreCase("user@shopflow.dev")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("Wrong!", "$2a$10$hash")).thenReturn(false);

        assertThrows(InvalidCredentialsException.class,
                () -> authService.login(new LoginRequest("user@shopflow.dev", "Wrong!")));
    }

    @Test
    void login_wrongPassword_throwsInvalidCredentials() {
        Customer customer = Customer.builder()
                .id(UUID.randomUUID())
                .email("user@shopflow.dev")
                .passwordHash("$2a$10$hash")
                .status(AccountStatus.ACTIVE)
                .role(Role.ROLE_CUSTOMER)
                .build();

        when(customerRepository.findByEmailIgnoreCase("user@shopflow.dev")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("Wrong!", "$2a$10$hash")).thenReturn(false);

        assertThrows(InvalidCredentialsException.class,
                () -> authService.login(new LoginRequest("user@shopflow.dev", "Wrong!")));
    }

    @Test
    void getCurrentUser_validPrincipal_mapsClaims() {
        UUID customerId = UUID.randomUUID();
        JwtTokenValidator.ValidatedTokenClaims principal =
                new JwtTokenValidator.ValidatedTokenClaims(customerId, "user@shopflow.dev", Role.ROLE_CUSTOMER.name());

        AuthenticatedUserResponse response = authService.getCurrentUser(principal);

        assertEquals(customerId, response.customerId());
        assertEquals("user@shopflow.dev", response.email());
        assertEquals(Role.ROLE_CUSTOMER.name(), response.role());
    }

    @Test
    void getCurrentUser_nullPrincipal_throwsAccessDenied() {
        assertThrows(AccessDeniedException.class, () -> authService.getCurrentUser(null));
    }
}
