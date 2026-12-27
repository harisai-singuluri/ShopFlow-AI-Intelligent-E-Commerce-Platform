package com.shopflow.customer.dto;

import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Role;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponse {

    private UUID id;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private AccountStatus status;
    private Role role;
    private List<AddressResponse> addresses;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
