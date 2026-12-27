package com.shopflow.security;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.shopflow.customer.model.Role;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

class ResourceOwnershipServiceTest {

    private final ResourceOwnershipService ownershipService = new ResourceOwnershipService();

    @Test
    void assertOwnerOrAdmin_matchingCustomer_succeeds() {
        UUID customerId = UUID.randomUUID();
        JwtTokenValidator.ValidatedTokenClaims principal =
                new JwtTokenValidator.ValidatedTokenClaims(customerId, "user@shopflow.dev", Role.ROLE_CUSTOMER.name());

        assertDoesNotThrow(() -> ownershipService.assertOwnerOrAdmin(principal, customerId));
    }

    @Test
    void assertOwnerOrAdmin_adminForOtherCustomer_succeeds() {
        JwtTokenValidator.ValidatedTokenClaims admin = new JwtTokenValidator.ValidatedTokenClaims(
                UUID.randomUUID(), "admin@shopflow.dev", Role.ROLE_ADMIN.name());

        assertDoesNotThrow(() -> ownershipService.assertOwnerOrAdmin(admin, UUID.randomUUID()));
    }

    @Test
    void assertOwnerOrAdmin_differentCustomer_throwsAccessDenied() {
        JwtTokenValidator.ValidatedTokenClaims customer = new JwtTokenValidator.ValidatedTokenClaims(
                UUID.randomUUID(), "user@shopflow.dev", Role.ROLE_CUSTOMER.name());

        assertThrows(AccessDeniedException.class,
                () -> ownershipService.assertOwnerOrAdmin(customer, UUID.randomUUID()));
    }

    @Test
    void assertOwnerOrAdmin_nullPrincipal_throwsAccessDenied() {
        assertThrows(AccessDeniedException.class,
                () -> ownershipService.assertOwnerOrAdmin(null, UUID.randomUUID()));
    }

    @Test
    void assertOwnerOrAdmin_nullTargetCustomerId_throwsAccessDenied() {
        JwtTokenValidator.ValidatedTokenClaims customer = new JwtTokenValidator.ValidatedTokenClaims(
                UUID.randomUUID(), "user@shopflow.dev", Role.ROLE_CUSTOMER.name());

        assertThrows(AccessDeniedException.class,
                () -> ownershipService.assertOwnerOrAdmin(customer, null));
    }
}
