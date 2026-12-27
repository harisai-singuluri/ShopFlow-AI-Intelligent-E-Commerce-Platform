package com.shopflow.config;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app.security.jwt")
public record JwtProperties(
        @NotBlank(message = "JWT issuer must be configured")
        String issuer,
        @NotBlank(message = "JWT secret must be configured via JWT_SECRET")
        @Size(min = 32, message = "JWT secret must be at least 32 characters (256 bits) for HMAC-SHA256")
        String secret,
        @Min(value = 60, message = "JWT expirationSeconds must be at least 60 seconds")
        long expirationSeconds
) {}
