package com.shopflow.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.shopflow.config.JwtProperties;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.model.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.WeakKeyException;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class JwtTokenProviderTest {

    private static final String SECRET = "shopflow-unit-test-hmac-sha256-signing-secret-key-2026";
    private static final String ISSUER = "shopflow";

    @Test
    void generateToken_containsExpectedClaimsAndExpiry() {
        JwtProperties properties = new JwtProperties(ISSUER, SECRET, 1800L);
        JwtTokenProvider provider = new JwtTokenProvider(properties);

        UUID customerId = UUID.randomUUID();
        Customer customer = Customer.builder()
                .id(customerId)
                .email("customer@shopflow.dev")
                .passwordHash("$2a$10$hash")
                .firstName("Test")
                .lastName("User")
                .status(AccountStatus.ACTIVE)
                .role(Role.ROLE_CUSTOMER)
                .build();

        String token = provider.generateToken(customer);

        assertNotNull(token);
        assertEquals(1800L, provider.getExpirationSeconds());

        Claims claims = Jwts.parser()
                .verifyWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .build()
                .parseSignedClaims(token)
                .getPayload();

        assertEquals(ISSUER, claims.getIssuer());
        assertEquals(customerId.toString(), claims.getSubject());
        assertEquals("customer@shopflow.dev", claims.get("email", String.class));
        assertEquals(Role.ROLE_CUSTOMER.name(), claims.get("role", String.class));
        assertNotNull(claims.getIssuedAt());
        assertNotNull(claims.getExpiration());
        assertTrue(claims.getExpiration().after(claims.getIssuedAt()));
    }

    @Test
    void constructor_withWeakSecret_throwsWeakKeyException() {
        JwtProperties weakProperties = new JwtProperties(ISSUER, "short-secret", 3600L);

        assertThrows(WeakKeyException.class, () -> new JwtTokenProvider(weakProperties));
    }
}
