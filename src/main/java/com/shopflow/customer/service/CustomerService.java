package com.shopflow.customer.service;

import com.shopflow.customer.dto.AddressRequest;
import com.shopflow.customer.dto.AddressResponse;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.dto.CustomerResponse;
import com.shopflow.customer.dto.CustomerUpdateRequest;
import java.util.List;
import java.util.UUID;

public interface CustomerService {

    CustomerResponse registerCustomer(CustomerRegistrationRequest request);

    CustomerResponse getCustomerById(UUID customerId);

    CustomerResponse updateCustomer(UUID customerId, CustomerUpdateRequest request);

    AddressResponse addAddress(UUID customerId, AddressRequest request);

    List<AddressResponse> getAddresses(UUID customerId);

    AddressResponse updateAddress(UUID customerId, UUID addressId, AddressRequest request);

    void deleteAddress(UUID customerId, UUID addressId);
}
