package com.shopflow.security;

import com.shopflow.customer.model.Role;
import java.util.UUID;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

@Service
public class ResourceOwnershipService {

    public void assertOwnerOrAdmin(JwtTokenValidator.ValidatedTokenClaims principal, UUID targetCustomerId) {
        if (principal == null || principal.customerId() == null) {
            throw new AccessDeniedException("Missing authenticated principal");
        }
        if (targetCustomerId == null) {
            throw new AccessDeniedException("Missing target customer identifier");
        }
        boolean isAdmin = Role.ROLE_ADMIN.name().equals(principal.role());
        if (!isAdmin && !principal.customerId().equals(targetCustomerId)) {
            throw new AccessDeniedException("Access denied for requested customer resource");
        }
    }
}
