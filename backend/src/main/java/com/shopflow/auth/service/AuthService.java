package com.shopflow.auth.service;

import com.shopflow.auth.dto.AuthenticatedUserResponse;
import com.shopflow.auth.dto.LoginRequest;
import com.shopflow.auth.dto.TokenResponse;
import com.shopflow.security.JwtTokenValidator;

public interface AuthService {

    TokenResponse login(LoginRequest request);

    AuthenticatedUserResponse getCurrentUser(JwtTokenValidator.ValidatedTokenClaims principal);
}
