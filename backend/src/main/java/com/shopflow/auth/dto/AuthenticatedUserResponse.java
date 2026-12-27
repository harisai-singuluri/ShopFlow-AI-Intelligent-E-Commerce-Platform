package com.shopflow.auth.dto;

import java.util.UUID;

public record AuthenticatedUserResponse(
        UUID customerId,
        String email,
        String role
) {}
