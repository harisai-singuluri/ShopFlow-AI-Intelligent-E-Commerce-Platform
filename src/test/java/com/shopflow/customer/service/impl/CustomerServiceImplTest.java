package com.shopflow.customer.service.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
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
import com.shopflow.customer.dto.CustomerUpdateRequest;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.Address;
import com.shopflow.customer.model.AddressType;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.model.Role;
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
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class CustomerServiceImplTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private AddressRepository addressRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private CustomerServiceImpl customerService;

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
        when(customerRepository.saveAndFlush(any(Customer.class))).thenAnswer(invocation -> {
            Customer c = invocation.getArgument(0);
            c.setId(customerId);
            c.setCreatedAt(now);
            c.setUpdatedAt(now);
            return c;
        });

        CustomerResponse response = customerService.registerCustomer(registrationRequest);

        assertNotNull(response);
        assertEquals(customerId, response.getId());
        assertEquals("aarav.sharma@example.com", response.getEmail());
        assertEquals(AccountStatus.ACTIVE, response.getStatus());
        assertEquals(Role.ROLE_CUSTOMER, response.getRole());
        assertTrue(response.getAddresses().isEmpty());
        ArgumentCaptor<Customer> customerCaptor = ArgumentCaptor.forClass(Customer.class);
        verify(customerRepository).saveAndFlush(customerCaptor.capture());
        verify(passwordEncoder).encode("SecretPass123");
        verify(addressRepository, never()).findByCustomerId(any(UUID.class));
        assertEquals(Role.ROLE_CUSTOMER, customerCaptor.getValue().getRole());
        assertEquals(encodedPassword, customerCaptor.getValue().getPasswordHash());
        assertNotEquals(registrationRequest.getPassword(), customerCaptor.getValue().getPasswordHash());
    }

    @Test
    void registerCustomer_whenEmailExists_shouldThrowConflictWithoutLeakingEmail() {
        when(customerRepository.existsByEmailIgnoreCase("aarav.sharma@example.com")).thenReturn(true);

        CustomerAlreadyExistsException ex = assertThrows(CustomerAlreadyExistsException.class,
                () -> customerService.registerCustomer(registrationRequest));
        assertFalse(ex.getMessage().toLowerCase().contains("aarav"));
        verify(customerRepository, never()).saveAndFlush(any(Customer.class));
    }

    @Test
    void registerCustomer_whenConcurrentEmailConstraintViolation_shouldThrowCustomerAlreadyExists() {
        when(customerRepository.existsByEmailIgnoreCase("aarav.sharma@example.com")).thenReturn(false);
        when(passwordEncoder.encode("SecretPass123")).thenReturn("encoded-SecretPass123");
        when(customerRepository.saveAndFlush(any(Customer.class)))
                .thenThrow(new DataIntegrityViolationException(
                        "duplicate key value violates unique constraint \"uq_customers_email_lower\""));

        CustomerAlreadyExistsException ex = assertThrows(CustomerAlreadyExistsException.class,
                () -> customerService.registerCustomer(registrationRequest));
        assertFalse(ex.getMessage().toLowerCase().contains("aarav"));
    }

    @Test
    void updateCustomer_shouldUpdateProfileFieldsAndKeepStatus() {
        Customer existing = Customer.builder()
                .id(customerId)
                .email("aarav.sharma@example.com")
                .passwordHash("encoded-hash")
                .firstName("Aarav")
                .lastName("Sharma")
                .phoneNumber("+91-9876543210")
                .status(AccountStatus.SUSPENDED)
                .build();
        CustomerUpdateRequest updateRequest = CustomerUpdateRequest.builder()
                .firstName("  Aarav  ")
                .lastName("  Verma ")
                .phoneNumber("   ")
                .build();

        when(customerRepository.findById(customerId)).thenReturn(Optional.of(existing));
        when(customerRepository.save(existing)).thenReturn(existing);
        when(addressRepository.findByCustomerId(customerId)).thenReturn(List.of());

        CustomerResponse response = customerService.updateCustomer(customerId, updateRequest);

        assertEquals("Aarav", response.getFirstName());
        assertEquals("Verma", response.getLastName());
        assertNull(response.getPhoneNumber());
        assertEquals(AccountStatus.SUSPENDED, response.getStatus());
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
        verify(addressRepository, never()).flush();
    }

    @Test
    void addAddress_whenNewDefaultAdded_shouldClearPreviousDefaultAndFlushBeforeInsert() {
        Customer customer = Customer.builder()
                .id(customerId)
                .email("aarav.sharma@example.com")
                .passwordHash("$2a$10$hashedvalue")
                .firstName("Aarav")
                .lastName("Sharma")
                .status(AccountStatus.ACTIVE)
                .build();
        Address existingDefault = Address.builder()
                .id(UUID.randomUUID())
                .customer(customer)
                .addressType(AddressType.SHIPPING)
                .streetLine1("Old Street")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560001")
                .country("India")
                .isDefault(true)
                .build();
        AddressRequest newDefaultRequest = AddressRequest.builder()
                .addressType(AddressType.SHIPPING)
                .streetLine1("New Street")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560038")
                .country("India")
                .isDefault(true)
                .build();

        when(customerRepository.findById(customerId)).thenReturn(Optional.of(customer));
        when(addressRepository.findByCustomerId(customerId)).thenReturn(List.of(existingDefault));
        when(addressRepository.save(any(Address.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AddressResponse response = customerService.addAddress(customerId, newDefaultRequest);

        assertFalse(existingDefault.getIsDefault());
        assertTrue(response.getIsDefault());
        InOrder inOrder = Mockito.inOrder(addressRepository);
        inOrder.verify(addressRepository).save(existingDefault);
        inOrder.verify(addressRepository).flush();
        inOrder.verify(addressRepository).save(any(Address.class));
    }

    @Test
    void updateAddress_whenSettingDefault_shouldClearOtherDefaultAndPreserveOmittedType() {
        Customer customer = Customer.builder().id(customerId).status(AccountStatus.ACTIVE).build();
        UUID oldDefaultId = UUID.randomUUID();
        UUID targetId = UUID.randomUUID();
        Address oldDefault = Address.builder()
                .id(oldDefaultId)
                .customer(customer)
                .addressType(AddressType.SHIPPING)
                .streetLine1("Old Street")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560001")
                .country("India")
                .isDefault(true)
                .build();
        Address target = Address.builder()
                .id(targetId)
                .customer(customer)
                .addressType(AddressType.BILLING)
                .streetLine1("Target Street")
                .streetLine2("Apt 4")
                .city("Mumbai")
                .state("Maharashtra")
                .postalCode("400001")
                .country("India")
                .isDefault(false)
                .build();
        AddressRequest updateRequest = AddressRequest.builder()
                .streetLine1("Updated Street")
                .streetLine2("  ")
                .city("Pune")
                .state("Maharashtra")
                .postalCode("411001")
                .country("India")
                .isDefault(true)
                .build();

        when(customerRepository.findById(customerId)).thenReturn(Optional.of(customer));
        when(addressRepository.findByIdAndCustomerId(targetId, customerId)).thenReturn(Optional.of(target));
        when(addressRepository.findByCustomerId(customerId)).thenReturn(List.of(oldDefault, target));
        when(addressRepository.save(any(Address.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AddressResponse response = customerService.updateAddress(customerId, targetId, updateRequest);

        assertFalse(oldDefault.getIsDefault());
        assertTrue(response.getIsDefault());
        assertEquals(AddressType.BILLING, response.getAddressType());
        assertNull(response.getStreetLine2());
        assertEquals("Pune", response.getCity());
        verify(addressRepository).flush();
    }

    @Test
    void deleteAddress_whenExists_shouldDelete() {
        Customer customer = Customer.builder().id(customerId).status(AccountStatus.ACTIVE).build();
        UUID addressId = UUID.randomUUID();
        Address address = Address.builder().id(addressId).customer(customer).build();

        when(customerRepository.findById(customerId)).thenReturn(Optional.of(customer));
        when(addressRepository.findByIdAndCustomerId(addressId, customerId)).thenReturn(Optional.of(address));

        customerService.deleteAddress(customerId, addressId);

        verify(addressRepository).delete(address);
    }
}
