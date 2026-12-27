package com.shopflow.customer.controller;

import com.shopflow.common.dto.ApiResponse;
import com.shopflow.customer.dto.AddressRequest;
import com.shopflow.customer.dto.AddressResponse;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.dto.CustomerResponse;
import com.shopflow.customer.dto.CustomerUpdateRequest;
import com.shopflow.customer.service.CustomerService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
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
            @PathVariable UUID customerId,
            @AuthenticationPrincipal Jwt jwt) {
        requireOwner(customerId, jwt);
        CustomerResponse customer = customerService.getCustomerById(customerId);
        return ResponseEntity.ok(ApiResponse.success("Customer retrieved successfully", customer));
    }

    @PutMapping("/{customerId}")
    public ResponseEntity<ApiResponse<CustomerResponse>> updateCustomer(
            @PathVariable UUID customerId,
            @Valid @RequestBody CustomerUpdateRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        requireOwner(customerId, jwt);
        CustomerResponse updated = customerService.updateCustomer(customerId, request);
        return ResponseEntity.ok(ApiResponse.success("Customer updated successfully", updated));
    }

    @PostMapping("/{customerId}/addresses")
    public ResponseEntity<ApiResponse<AddressResponse>> addAddress(
            @PathVariable UUID customerId,
            @Valid @RequestBody AddressRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        requireOwner(customerId, jwt);
        AddressResponse created = customerService.addAddress(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Address added successfully", created));
    }

    @GetMapping("/{customerId}/addresses")
    public ResponseEntity<ApiResponse<List<AddressResponse>>> getAddresses(
            @PathVariable UUID customerId,
            @AuthenticationPrincipal Jwt jwt) {
        requireOwner(customerId, jwt);
        List<AddressResponse> addresses = customerService.getAddresses(customerId);
        return ResponseEntity.ok(ApiResponse.success("Addresses retrieved successfully", addresses));
    }

    /**
     * Full-update endpoint for street/city/state/postalCode/country fields (omitting
     * {@code streetLine2} clears it). {@code addressType} and {@code isDefault} are preserved when null.
     */
    @PutMapping("/{customerId}/addresses/{addressId}")
    public ResponseEntity<ApiResponse<AddressResponse>> updateAddress(
            @PathVariable UUID customerId,
            @PathVariable UUID addressId,
            @Valid @RequestBody AddressRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        requireOwner(customerId, jwt);
        AddressResponse updated = customerService.updateAddress(customerId, addressId, request);
        return ResponseEntity.ok(ApiResponse.success("Address updated successfully", updated));
    }

    @DeleteMapping("/{customerId}/addresses/{addressId}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @PathVariable UUID customerId,
            @PathVariable UUID addressId,
            @AuthenticationPrincipal Jwt jwt) {
        requireOwner(customerId, jwt);
        customerService.deleteAddress(customerId, addressId);
        return ResponseEntity.ok(ApiResponse.success("Address deleted successfully", null));
    }

    private void requireOwner(UUID customerId, Jwt jwt) {
        if (jwt == null || !customerId.toString().equals(jwt.getSubject())) {
            throw new AccessDeniedException("Customer data belongs to another account");
        }
    }
}
