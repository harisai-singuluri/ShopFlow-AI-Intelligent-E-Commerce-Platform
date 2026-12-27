package com.shopflow.security;

import com.shopflow.config.JwtProperties;
import com.shopflow.customer.model.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Component;

@Component
public class JwtTokenValidator {

    private final JwtProperties properties;
    private final SecretKey signingKey;

    public JwtTokenValidator(JwtProperties properties) {
        this.properties = properties;
        this.signingKey = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
    }

    public ValidatedTokenClaims validateAndParse(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(signingKey)
                    .requireIssuer(properties.issuer())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            UUID customerId = UUID.fromString(claims.getSubject());
            String email = claims.get("email", String.class);
            String role = claims.get("role", String.class);

            if (email == null || email.isBlank() || role == null || role.isBlank()) {
                throw new JwtException("Missing required token claims");
            }
            // Reject unrecognized role strings early so downstream authorization sees only known roles.
            Role.valueOf(role);

            return new ValidatedTokenClaims(customerId, email, role);
        } catch (JwtException | IllegalArgumentException ex) {
            throw new InvalidTokenException("Invalid or expired JWT token", ex);
        }
    }

    public record ValidatedTokenClaims(UUID customerId, String email, String role) {}

    public static class InvalidTokenException extends RuntimeException {
        public InvalidTokenException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
