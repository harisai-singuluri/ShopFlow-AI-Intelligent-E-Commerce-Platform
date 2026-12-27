package com.shopflow.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.shopflow.config.JwtProperties;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.model.Role;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JwtTokenValidatorTest {

    private static final String SECRET = "shopflow-unit-test-hmac-sha256-signing-secret-key-2026";
    private static final String OTHER_SECRET = "another-completely-different-signing-secret-key-2026";
    private static final String ISSUER = "shopflow";

    private JwtTokenProvider provider;
    private JwtTokenValidator validator;
    private SecretKey signingKey;

    @BeforeEach
    void setUp() {
        JwtProperties properties = new JwtProperties(ISSUER, SECRET, 3600L);
        provider = new JwtTokenProvider(properties);
        validator = new JwtTokenValidator(properties);
        signingKey = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }

    @Test
    void validateAndParse_validToken_returnsClaims() {
        UUID customerId = UUID.randomUUID();
        Customer customer = Customer.builder()
                .id(customerId)
                .email("admin@shopflow.dev")
                .role(Role.ROLE_ADMIN)
                .status(AccountStatus.ACTIVE)
                .build();

        String token = provider.generateToken(customer);
        JwtTokenValidator.ValidatedTokenClaims claims = validator.validateAndParse(token);

        assertEquals(customerId, claims.customerId());
        assertEquals("admin@shopflow.dev", claims.email());
        assertEquals(Role.ROLE_ADMIN.name(), claims.role());
    }

    @Test
    void validateAndParse_wrongSignature_throwsInvalidTokenException() {
        SecretKey wrongKey = Keys.hmacShaKeyFor(OTHER_SECRET.getBytes(StandardCharsets.UTF_8));
        String forgedToken = Jwts.builder()
                .issuer(ISSUER)
                .subject(UUID.randomUUID().toString())
                .claim("email", "attacker@shopflow.dev")
                .claim("role", Role.ROLE_ADMIN.name())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(300)))
                .signWith(wrongKey)
                .compact();

        assertThrows(JwtTokenValidator.InvalidTokenException.class,
                () -> validator.validateAndParse(forgedToken));
    }

    @Test
    void validateAndParse_wrongIssuer_throwsInvalidTokenException() {
        String wrongIssuerToken = Jwts.builder()
                .issuer("other-issuer")
                .subject(UUID.randomUUID().toString())
                .claim("email", "user@shopflow.dev")
                .claim("role", Role.ROLE_CUSTOMER.name())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(300)))
                .signWith(signingKey)
                .compact();

        assertThrows(JwtTokenValidator.InvalidTokenException.class,
                () -> validator.validateAndParse(wrongIssuerToken));
    }

    @Test
    void validateAndParse_expiredToken_throwsInvalidTokenException() {
        String expiredToken = Jwts.builder()
                .issuer(ISSUER)
                .subject(UUID.randomUUID().toString())
                .claim("email", "user@shopflow.dev")
                .claim("role", Role.ROLE_CUSTOMER.name())
                .issuedAt(Date.from(Instant.now().minusSeconds(600)))
                .expiration(Date.from(Instant.now().minusSeconds(60)))
                .signWith(signingKey)
                .compact();

        assertThrows(JwtTokenValidator.InvalidTokenException.class,
                () -> validator.validateAndParse(expiredToken));
    }

    @Test
    void validateAndParse_missingEmailClaim_throwsInvalidTokenException() {
        String token = Jwts.builder()
                .issuer(ISSUER)
                .subject(UUID.randomUUID().toString())
                .claim("role", Role.ROLE_CUSTOMER.name())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(300)))
                .signWith(signingKey)
                .compact();

        assertThrows(JwtTokenValidator.InvalidTokenException.class,
                () -> validator.validateAndParse(token));
    }

    @Test
    void validateAndParse_unknownRoleClaim_throwsInvalidTokenException() {
        String token = Jwts.builder()
                .issuer(ISSUER)
                .subject(UUID.randomUUID().toString())
                .claim("email", "user@shopflow.dev")
                .claim("role", "ROLE_SUPERUSER")
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(300)))
                .signWith(signingKey)
                .compact();

        assertThrows(JwtTokenValidator.InvalidTokenException.class,
                () -> validator.validateAndParse(token));
    }

    @Test
    void validateAndParse_nonUuidSubject_throwsInvalidTokenException() {
        String token = Jwts.builder()
                .issuer(ISSUER)
                .subject("not-a-uuid")
                .claim("email", "user@shopflow.dev")
                .claim("role", Role.ROLE_CUSTOMER.name())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(300)))
                .signWith(signingKey)
                .compact();

        assertThrows(JwtTokenValidator.InvalidTokenException.class,
                () -> validator.validateAndParse(token));
    }

    @Test
    void validateAndParse_malformedToken_throwsInvalidTokenException() {
        assertThrows(JwtTokenValidator.InvalidTokenException.class,
                () -> validator.validateAndParse("not.a.valid.jwt"));
    }
}
