package com.shopflow.customer.service.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.shopflow.common.exception.CustomerAlreadyExistsException;
import com.shopflow.common.exception.ResourceNotFoundException;
import com.shopflow.customer.dto.AddressRequest;
import com.shopflow.customer.dto.AddressResponse;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.dto.CustomerResponse;
import com.shopflow.customer.impl.CustomerServiceImpl;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Address;
import com.shopflow.customer.model.AddressType;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.repository.AddressRepository;
import com.shopflow.customer.repository.CustomerRepository;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class CustomerServiceImplTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private AddressRepository addressRepository;

    private CustomerServiceImpl customerService;

    @Mock
    private PasswordEncoder passwordEncoder;

    private UUID customerId;
    private CustomerRegistrationRequest registrationRequest;

    @BeforeEach
    void setUp() {
        customerService = new CustomerServiceImpl(customerRepository, addressRepository, passwordEncoder);
        customerId = UUID.randomUUID();
        registrationRequest = CustomerRegistrationRequest.builder()
                .email("Aarav.Sharma@Example.com")
                .password("SecretPass123")
                .firstName("Aarav")
                .lastName("Sharma")
                .phoneNumber("+91-9876543210")
                .build();
    }

    @Test
    void registerCustomer_shouldHashPasswordAndNormalizeEmail() {
        String encodedPassword = "encoded-SecretPass123";
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        when(customerRepository.existsByEmailIgnoreCase("aarav.sharma@example.com")).thenReturn(false);
        when(passwordEncoder.encode("SecretPass123")).thenReturn(encodedPassword);
        when(customerRepository.save(any(Customer.class))).thenAnswer(invocation -> {
            Customer c = invocation.getArgument(0);
            c.setId(customerId);
            c.setCreatedAt(now);
            c.setUpdatedAt(now);
            return c;
        });
        when(addressRepository.findByCustomerId(customerId)).thenReturn(List.of());

        CustomerResponse response = customerService.registerCustomer(registrationRequest);

        assertNotNull(response);
        assertEquals(customerId, response.getId());
        assertEquals("aarav.sharma@example.com", response.getEmail());
        assertEquals(AccountStatus.ACTIVE, response.getStatus());
        ArgumentCaptor<Customer> customerCaptor = ArgumentCaptor.forClass(Customer.class);
        verify(customerRepository).save(customerCaptor.capture());
        verify(passwordEncoder).encode("SecretPass123");
        assertEquals(encodedPassword, customerCaptor.getValue().getPasswordHash());
        assertNotEquals(registrationRequest.getPassword(), customerCaptor.getValue().getPasswordHash());
    }

    @Test
    void registerCustomer_whenEmailExists_shouldThrowConflict() {
        when(customerRepository.existsByEmailIgnoreCase("aarav.sharma@example.com")).thenReturn(true);

        assertThrows(CustomerAlreadyExistsException.class,
                () -> customerService.registerCustomer(registrationRequest));
        verify(customerRepository, never()).save(any(Customer.class));
    }

    @Test
    void getCustomerById_whenMissing_shouldThrowNotFound() {
        when(customerRepository.findById(customerId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> customerService.getCustomerById(customerId));
    }

    @Test
    void addAddress_firstAddress_shouldDefaultToTrue() {
        Customer customer = Customer.builder()
                .id(customerId)
                .email("aarav.sharma@example.com")
                .passwordHash("$2a$10$hashedvalue")
                .firstName("Aarav")
                .lastName("Sharma")
                .status(AccountStatus.ACTIVE)
                .build();

        AddressRequest addressRequest = AddressRequest.builder()
                .addressType(AddressType.SHIPPING)
                .streetLine1("221B MG Road")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560001")
                .country("India")
                .build();

        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        when(customerRepository.findById(customerId)).thenReturn(Optional.of(customer));
        when(addressRepository.findByCustomerId(customerId)).thenReturn(List.of());
        when(addressRepository.save(any(Address.class))).thenAnswer(invocation -> {
            Address a = invocation.getArgument(0);
            a.setId(UUID.randomUUID());
            a.setCreatedAt(now);
            a.setUpdatedAt(now);
            return a;
        });

        AddressResponse response = customerService.addAddress(customerId, addressRequest);

        assertNotNull(response.getId());
        assertTrue(response.getIsDefault());
        assertNotEquals("SecretPass123", customer.getPasswordHash());
    }
}
