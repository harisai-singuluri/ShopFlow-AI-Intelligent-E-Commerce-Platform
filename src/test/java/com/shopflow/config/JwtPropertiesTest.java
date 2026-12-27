package com.shopflow.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.util.Set;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class JwtPropertiesTest {

    private static Validator validator;

    @BeforeAll
    static void setUpValidator() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    @Test
    void validProperties_passesValidation() {
        JwtProperties properties = new JwtProperties(
                "shopflow",
                "a-very-secure-signing-secret-with-at-least-32-bytes",
                3600L
        );

        Set<ConstraintViolation<JwtProperties>> violations = validator.validate(properties);
        assertTrue(violations.isEmpty());
        assertEquals("shopflow", properties.issuer());
        assertEquals(3600L, properties.expirationSeconds());
    }

    @Test
    void blankIssuer_failsValidation() {
        JwtProperties properties = new JwtProperties(
                "   ",
                "a-very-secure-signing-secret-with-at-least-32-bytes",
                3600L
        );

        assertFalse(validator.validate(properties).isEmpty());
    }

    @Test
    void shortSecret_failsValidation() {
        JwtProperties properties = new JwtProperties("shopflow", "too-short-secret", 3600L);

        assertFalse(validator.validate(properties).isEmpty());
    }

    @Test
    void blankSecret_failsValidation() {
        JwtProperties properties = new JwtProperties("shopflow", "", 3600L);

        assertFalse(validator.validate(properties).isEmpty());
    }

    @Test
    void expirationBelowMinimum_failsValidation() {
        JwtProperties properties = new JwtProperties(
                "shopflow",
                "a-very-secure-signing-secret-with-at-least-32-bytes",
                30L
        );

        assertFalse(validator.validate(properties).isEmpty());
    }
}
