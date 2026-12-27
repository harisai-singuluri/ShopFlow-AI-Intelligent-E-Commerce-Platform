package com.shopflow.security;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopflow.auth.dto.LoginRequest;
import com.shopflow.base.BaseIntegrationTest;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.model.Role;
import com.shopflow.customer.repository.CustomerRepository;
import java.util.Locale;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class AuthStatusSecurityIT extends BaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void login_mixedCaseEmail_returnsBearerToken() throws Exception {
        String email = "case." + UUID.randomUUID() + "@shopflow.test";
        String password = "StrongPass@2026";
        saveCustomer(email, password, AccountStatus.ACTIVE);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("  " + email.toUpperCase(Locale.ROOT) + "  ", password))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.data.expiresInSeconds").value(TEST_JWT_EXPIRATION_SECONDS));
    }

    @Test
    void login_unknownEmail_returns401InvalidCredentials() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("unknown." + UUID.randomUUID() + "@shopflow.test", "StrongPass@2026"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void login_suspendedAccountWithCorrectPassword_returns403AccountNotActive() throws Exception {
        String email = "suspended." + UUID.randomUUID() + "@shopflow.test";
        String password = "StrongPass@2026";
        saveCustomer(email, password, AccountStatus.SUSPENDED);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("ACCOUNT_NOT_ACTIVE"));
    }

    @Test
    void login_inactiveAccountWithCorrectPassword_returns403AccountNotActive() throws Exception {
        String email = "inactive." + UUID.randomUUID() + "@shopflow.test";
        String password = "StrongPass@2026";
        saveCustomer(email, password, AccountStatus.INACTIVE);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("ACCOUNT_NOT_ACTIVE"));
    }

    @Test
    void login_suspendedAccountWithWrongPassword_returns401WithoutLeakingStatus() throws Exception {
        String email = "suspended-badpw." + UUID.randomUUID() + "@shopflow.test";
        saveCustomer(email, "StrongPass@2026", AccountStatus.SUSPENDED);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, "wrong-password"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("INVALID_CREDENTIALS"));
    }

    private void saveCustomer(String email, String rawPassword, AccountStatus status) {
        Customer customer = Customer.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .firstName("Status")
                .lastName("Tester")
                .status(status)
                .role(Role.ROLE_CUSTOMER)
                .build();
        customerRepository.saveAndFlush(customer);
    }
}
