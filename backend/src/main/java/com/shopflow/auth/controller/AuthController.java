package com.shopflow.auth.controller;

import com.shopflow.auth.dto.AuthenticatedUserResponse;
import com.shopflow.auth.dto.LoginRequest;
import com.shopflow.auth.dto.TokenResponse;
import com.shopflow.auth.service.AuthService;
import com.shopflow.common.dto.ApiResponse;
import com.shopflow.security.JwtTokenValidator;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<TokenResponse>> login(@Valid @RequestBody LoginRequest request) {
        TokenResponse tokenResponse = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Authenticated successfully", tokenResponse));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthenticatedUserResponse>> me(
            @AuthenticationPrincipal JwtTokenValidator.ValidatedTokenClaims principal) {
        AuthenticatedUserResponse currentUser = authService.getCurrentUser(principal);
        return ResponseEntity.ok(ApiResponse.success("Authenticated user retrieved successfully", currentUser));
    }
}
