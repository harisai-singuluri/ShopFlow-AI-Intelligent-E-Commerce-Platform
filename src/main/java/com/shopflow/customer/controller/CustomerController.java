package com.shopflow.customer.controller;

import com.shopflow.common.dto.ApiResponse;
import com.shopflow.customer.dto.AddressRequest;
import com.shopflow.customer.dto.AddressResponse;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.dto.CustomerResponse;
import com.shopflow.customer.dto.CustomerUpdateRequest;
import com.shopflow.customer.service.CustomerService;
import com.shopflow.security.JwtTokenValidator;
import com.shopflow.security.ResourceOwnershipService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {

    private final CustomerService customerService;
    private final ResourceOwnershipService ownershipService;

    public CustomerController(
            CustomerService customerService,
            ResourceOwnershipService ownershipService) {
        this.customerService = customerService;
        this.ownershipService = ownershipService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<CustomerResponse>> registerCustomer(
            @Valid @RequestBody CustomerRegistrationRequest request) {
        CustomerResponse created = customerService.registerCustomer(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Customer registered successfully", created));
    }

    @GetMapping("/{customerId}")
    public ResponseEntity<ApiResponse<CustomerResponse>> getCustomerById(
            @AuthenticationPrincipal JwtTokenValidator.ValidatedTokenClaims principal,
            @PathVariable UUID customerId) {
        ownershipService.assertOwnerOrAdmin(principal, customerId);
        CustomerResponse customer = customerService.getCustomerById(customerId);
        return ResponseEntity.ok(ApiResponse.success("Customer retrieved successfully", customer));
    }

    @PutMapping("/{customerId}")
    public ResponseEntity<ApiResponse<CustomerResponse>> updateCustomer(
            @AuthenticationPrincipal JwtTokenValidator.ValidatedTokenClaims principal,
            @PathVariable UUID customerId,
            @Valid @RequestBody CustomerUpdateRequest request) {
        ownershipService.assertOwnerOrAdmin(principal, customerId);
        CustomerResponse updated = customerService.updateCustomer(customerId, request);
        return ResponseEntity.ok(ApiResponse.success("Customer updated successfully", updated));
    }

    @PostMapping("/{customerId}/addresses")
    public ResponseEntity<ApiResponse<AddressResponse>> addAddress(
            @AuthenticationPrincipal JwtTokenValidator.ValidatedTokenClaims principal,
            @PathVariable UUID customerId,
            @Valid @RequestBody AddressRequest request) {
        ownershipService.assertOwnerOrAdmin(principal, customerId);
        AddressResponse created = customerService.addAddress(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Address added successfully", created));
    }

    @GetMapping("/{customerId}/addresses")
    public ResponseEntity<ApiResponse<List<AddressResponse>>> getAddresses(
            @AuthenticationPrincipal JwtTokenValidator.ValidatedTokenClaims principal,
            @PathVariable UUID customerId) {
        ownershipService.assertOwnerOrAdmin(principal, customerId);
        List<AddressResponse> addresses = customerService.getAddresses(customerId);
        return ResponseEntity.ok(ApiResponse.success("Addresses retrieved successfully", addresses));
    }

    /**
     * Full-update endpoint for street/city/state/postalCode/country fields (omitting
     * {@code streetLine2} clears it). {@code addressType} and {@code isDefault} are preserved when null.
     */
    @PutMapping("/{customerId}/addresses/{addressId}")
    public ResponseEntity<ApiResponse<AddressResponse>> updateAddress(
            @AuthenticationPrincipal JwtTokenValidator.ValidatedTokenClaims principal,
            @PathVariable UUID customerId,
            @PathVariable UUID addressId,
            @Valid @RequestBody AddressRequest request) {
        ownershipService.assertOwnerOrAdmin(principal, customerId);
        AddressResponse updated = customerService.updateAddress(customerId, addressId, request);
        return ResponseEntity.ok(ApiResponse.success("Address updated successfully", updated));
    }

    @DeleteMapping("/{customerId}/addresses/{addressId}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @AuthenticationPrincipal JwtTokenValidator.ValidatedTokenClaims principal,
            @PathVariable UUID customerId,
            @PathVariable UUID addressId) {
        ownershipService.assertOwnerOrAdmin(principal, customerId);
        customerService.deleteAddress(customerId, addressId);
        return ResponseEntity.ok(ApiResponse.success("Address deleted successfully", null));
    }
}
