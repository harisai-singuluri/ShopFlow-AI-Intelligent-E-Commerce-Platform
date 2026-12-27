package com.shopflow.security;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopflow.auth.dto.LoginRequest;
import com.shopflow.base.BaseIntegrationTest;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.model.Role;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class JwtSecurityIT extends BaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void customerProfile_withoutToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/customers/{id}", UUID.randomUUID()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));
    }

    @Test
    void customerProfile_withMalformedToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/customers/{id}", UUID.randomUUID())
                        .header("Authorization", "Bearer not-a-valid-jwt"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));
    }

    @Test
    void customerProfile_withWrongSignatureToken_returnsUnauthorized() throws Exception {
        SecretKey wrongKey = Keys.hmacShaKeyFor(
                "wrong-secret-key-for-tampering-integration-test-2026".getBytes(StandardCharsets.UTF_8));
        String forged = Jwts.builder()
                .issuer(TEST_JWT_ISSUER)
                .subject(UUID.randomUUID().toString())
                .claim("email", "forged@shopflow.test")
                .claim("role", Role.ROLE_ADMIN.name())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(600)))
                .signWith(wrongKey)
                .compact();

        mockMvc.perform(get("/api/v1/customers/{id}", UUID.randomUUID())
                        .header("Authorization", "Bearer " + forged))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));
    }

    @Test
    void customerProfile_withExpiredToken_returnsUnauthorized() throws Exception {
        SecretKey key = Keys.hmacShaKeyFor(TEST_JWT_SECRET.getBytes(StandardCharsets.UTF_8));
        String expired = Jwts.builder()
                .issuer(TEST_JWT_ISSUER)
                .subject(UUID.randomUUID().toString())
                .claim("email", "expired@shopflow.test")
                .claim("role", Role.ROLE_CUSTOMER.name())
                .issuedAt(Date.from(Instant.now().minusSeconds(600)))
                .expiration(Date.from(Instant.now().minusSeconds(60)))
                .signWith(key)
                .compact();

        mockMvc.perform(get("/api/v1/customers/{id}", UUID.randomUUID())
                        .header("Authorization", "Bearer " + expired))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));
    }

    @Test
    void customerProfile_withWrongIssuerToken_returnsUnauthorized() throws Exception {
        SecretKey key = Keys.hmacShaKeyFor(TEST_JWT_SECRET.getBytes(StandardCharsets.UTF_8));
        String wrongIssuer = Jwts.builder()
                .issuer("untrusted-issuer")
                .subject(UUID.randomUUID().toString())
                .claim("email", "user@shopflow.test")
                .claim("role", Role.ROLE_CUSTOMER.name())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(600)))
                .signWith(key)
                .compact();

        mockMvc.perform(get("/api/v1/customers/{id}", UUID.randomUUID())
                        .header("Authorization", "Bearer " + wrongIssuer))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));
    }

    @Test
    void authMe_withoutToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("UNAUTHORIZED"));
    }

    @Test
    void authMe_withValidToken_returnsPrincipalClaims() throws Exception {
        String email = "me." + UUID.randomUUID() + "@shopflow.test";
        String password = "StrongPass@2026";
        String customerId = registerCustomer(email, password);
        String token = login(email, password);

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.customerId").value(customerId))
                .andExpect(jsonPath("$.data.email").value(email))
                .andExpect(jsonPath("$.data.role").value("ROLE_CUSTOMER"));
    }

    @Test
    void publicEndpoints_withoutToken_remainAccessible() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/products"))
                .andExpect(status().isOk());
    }

    private String registerCustomer(String email, String password) throws Exception {
        CustomerRegistrationRequest request = CustomerRegistrationRequest.builder()
                .email(email)
                .password(password)
                .firstName("Jwt")
                .lastName("Tester")
                .build();
        MvcResult result = mockMvc.perform(post("/api/v1/customers/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("id").asText();
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }
}
