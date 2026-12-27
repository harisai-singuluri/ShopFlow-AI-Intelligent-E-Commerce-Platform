package com.shopflow.customer.dto;

import com.shopflow.customer.model.AddressType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Request payload for creating or replacing a customer address.
 * <p>On {@code PUT}, required fields ({@code streetLine1}, {@code city}, {@code state},
 * {@code postalCode}, {@code country}) must always be sent and {@code streetLine2} is cleared
 * when omitted or blank. {@code addressType} and {@code isDefault} remain optional:
 * on create they default to {@code SHIPPING} (and {@code true} for a customer's first address);
 * on update omitting them preserves the existing values.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressRequest {

    private AddressType addressType;

    @NotBlank(message = "Street line 1 is required")
    @Size(max = 255, message = "Street line 1 must not exceed 255 characters")
    private String streetLine1;

    @Size(max = 255, message = "Street line 2 must not exceed 255 characters")
    private String streetLine2;

    @NotBlank(message = "City is required")
    @Size(max = 100, message = "City must not exceed 100 characters")
    private String city;

    @NotBlank(message = "State is required")
    @Size(max = 100, message = "State must not exceed 100 characters")
    private String state;

    @NotBlank(message = "Postal code is required")
    @Size(max = 20, message = "Postal code must not exceed 20 characters")
    private String postalCode;

    @NotBlank(message = "Country is required")
    @Size(max = 100, message = "Country must not exceed 100 characters")
    private String country;

    private Boolean isDefault;
}
