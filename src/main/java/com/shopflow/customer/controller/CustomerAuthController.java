package com.shopflow.customer.controller;

import com.shopflow.common.dto.ApiResponse;
import com.shopflow.customer.auth.CustomerAuthenticationService;
import com.shopflow.customer.dto.CustomerLoginRequest;
import com.shopflow.customer.dto.CustomerLoginResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class CustomerAuthController {

    private final CustomerAuthenticationService authenticationService;

    public CustomerAuthController(CustomerAuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<CustomerLoginResponse>> login(
            @Valid @RequestBody CustomerLoginRequest request) {
        CustomerLoginResponse response = authenticationService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }
}
