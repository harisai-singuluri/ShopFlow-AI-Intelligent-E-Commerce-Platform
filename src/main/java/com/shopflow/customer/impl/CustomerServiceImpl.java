package com.shopflow.customer.impl;

import com.shopflow.common.exception.CustomerAlreadyExistsException;
import com.shopflow.common.exception.ResourceNotFoundException;
import com.shopflow.customer.dto.AddressRequest;
import com.shopflow.customer.dto.AddressResponse;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.dto.CustomerResponse;
import com.shopflow.customer.dto.CustomerUpdateRequest;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Address;
import com.shopflow.customer.model.AddressType;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.repository.AddressRepository;
import com.shopflow.customer.repository.CustomerRepository;
import com.shopflow.customer.CustomerService;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final AddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerServiceImpl(
            CustomerRepository customerRepository,
            AddressRepository addressRepository,
            PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.addressRepository = addressRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public CustomerResponse registerCustomer(CustomerRegistrationRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        if (customerRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new CustomerAlreadyExistsException("Customer already exists");
        }

        Customer customer = Customer.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .phoneNumber(normalizeOptional(request.getPhoneNumber()))
                .status(AccountStatus.ACTIVE)
                .build();

        Customer saved = customerRepository.save(customer);
        return toCustomerResponse(saved);
    }

    @Override
    public CustomerResponse getCustomerById(UUID customerId) {
        Customer customer = findCustomerOrThrow(customerId);
        return toCustomerResponse(customer);
    }

    @Override
    @Transactional
    public CustomerResponse updateCustomer(UUID customerId, CustomerUpdateRequest request) {
        Customer customer = findCustomerOrThrow(customerId);

        customer.setFirstName(request.getFirstName().trim());
        customer.setLastName(request.getLastName().trim());
        customer.setPhoneNumber(normalizeOptional(request.getPhoneNumber()));

        Customer updated = customerRepository.save(customer);
        return toCustomerResponse(updated);
    }

    @Override
    @Transactional
    public AddressResponse addAddress(UUID customerId, AddressRequest request) {
        Customer customer = findCustomerOrThrow(customerId);

        boolean makeDefault = Boolean.TRUE.equals(request.getIsDefault());
        List<Address> existingAddresses = addressRepository.findByCustomerId(customerId);
        if (existingAddresses.isEmpty() && request.getIsDefault() == null) {
            makeDefault = true;
        }
        if (makeDefault) {
            clearExistingDefault(existingAddresses);
        }

        Address address = Address.builder()
                .customer(customer)
                .addressType(request.getAddressType() != null ? request.getAddressType() : AddressType.SHIPPING)
                .streetLine1(request.getStreetLine1().trim())
                .streetLine2(normalizeOptional(request.getStreetLine2()))
                .city(request.getCity().trim())
                .state(request.getState().trim())
                .postalCode(request.getPostalCode().trim())
                .country(request.getCountry().trim())
                .isDefault(makeDefault)
                .build();

        Address saved = addressRepository.save(address);
        return toAddressResponse(saved);
    }

    @Override
    public List<AddressResponse> getAddresses(UUID customerId) {
        findCustomerOrThrow(customerId);
        return addressRepository.findByCustomerId(customerId).stream()
                .map(this::toAddressResponse)
                .toList();
    }

    @Override
    @Transactional
    public AddressResponse updateAddress(UUID customerId, UUID addressId, AddressRequest request) {
        findCustomerOrThrow(customerId);
        Address address = findAddressForCustomerOrThrow(addressId, customerId);

        if (Boolean.TRUE.equals(request.getIsDefault())) {
            clearExistingDefault(addressRepository.findByCustomerId(customerId));
            address.setIsDefault(true);
        } else if (Boolean.FALSE.equals(request.getIsDefault())) {
            address.setIsDefault(false);
        }

        if (request.getAddressType() != null) {
            address.setAddressType(request.getAddressType());
        }
        address.setStreetLine1(request.getStreetLine1().trim());
        address.setStreetLine2(normalizeOptional(request.getStreetLine2()));
        address.setCity(request.getCity().trim());
        address.setState(request.getState().trim());
        address.setPostalCode(request.getPostalCode().trim());
        address.setCountry(request.getCountry().trim());

        Address updated = addressRepository.save(address);
        return toAddressResponse(updated);
    }

    @Override
    @Transactional
    public void deleteAddress(UUID customerId, UUID addressId) {
        findCustomerOrThrow(customerId);
        Address address = findAddressForCustomerOrThrow(addressId, customerId);
        addressRepository.delete(address);
    }

    private void clearExistingDefault(List<Address> addresses) {
        for (Address addr : addresses) {
            if (Boolean.TRUE.equals(addr.getIsDefault())) {
                addr.setIsDefault(false);
                addressRepository.save(addr);
            }
        }
    }

    private Customer findCustomerOrThrow(UUID customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));
    }

    private Address findAddressForCustomerOrThrow(UUID addressId, UUID customerId) {
        return addressRepository.findByIdAndCustomerId(addressId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Address not found with id: " + addressId + " for customer: " + customerId));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private CustomerResponse toCustomerResponse(Customer customer) {
        List<AddressResponse> addressResponses = addressRepository.findByCustomerId(customer.getId()).stream()
                .map(this::toAddressResponse)
                .toList();

        return CustomerResponse.builder()
                .id(customer.getId())
                .email(customer.getEmail())
                .firstName(customer.getFirstName())
                .lastName(customer.getLastName())
                .phoneNumber(customer.getPhoneNumber())
                .status(customer.getStatus())
                .addresses(addressResponses)
                .createdAt(customer.getCreatedAt())
                .updatedAt(customer.getUpdatedAt())
                .build();
    }

    private AddressResponse toAddressResponse(Address address) {
        return AddressResponse.builder()
                .id(address.getId())
                .addressType(address.getAddressType())
                .streetLine1(address.getStreetLine1())
                .streetLine2(address.getStreetLine2())
                .city(address.getCity())
                .state(address.getState())
                .postalCode(address.getPostalCode())
                .country(address.getCountry())
                .isDefault(address.getIsDefault())
                .createdAt(address.getCreatedAt())
                .updatedAt(address.getUpdatedAt())
                .build();
    }
}
