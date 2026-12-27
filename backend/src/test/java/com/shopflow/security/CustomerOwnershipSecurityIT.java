package com.shopflow.security;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopflow.auth.dto.LoginRequest;
import com.shopflow.base.BaseIntegrationTest;
import com.shopflow.customer.dto.AddressRequest;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.dto.CustomerUpdateRequest;
import com.shopflow.customer.model.AccountStatus;
import com.shopflow.customer.model.AddressType;
import com.shopflow.customer.model.Customer;
import com.shopflow.customer.model.Role;
import com.shopflow.customer.repository.CustomerRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class CustomerOwnershipSecurityIT extends BaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void customerCannotAccessAnotherCustomersProfileOrAddresses() throws Exception {
        String password = "StrongPass@2026";
        String ownerEmail = "owner." + UUID.randomUUID() + "@shopflow.test";
        String attackerEmail = "attacker." + UUID.randomUUID() + "@shopflow.test";

        String ownerId = registerCustomer(ownerEmail, password);
        registerCustomer(attackerEmail, password);

        String ownerToken = login(ownerEmail, password);
        String attackerToken = login(attackerEmail, password);

        AddressRequest addressRequest = AddressRequest.builder()
                .addressType(AddressType.SHIPPING)
                .streetLine1("100 Feet Road")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560038")
                .country("India")
                .isDefault(true)
                .build();

        MvcResult addressResult = mockMvc.perform(post("/api/v1/customers/{id}/addresses", ownerId)
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addressRequest)))
                .andExpect(status().isCreated())
                .andReturn();
        String addressId = objectMapper.readTree(addressResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        mockMvc.perform(get("/api/v1/customers/{id}", ownerId)
                        .header("Authorization", "Bearer " + attackerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));

        CustomerUpdateRequest updateRequest = CustomerUpdateRequest.builder()
                .firstName("Tampered")
                .lastName("Name")
                .build();
        mockMvc.perform(put("/api/v1/customers/{id}", ownerId)
                        .header("Authorization", "Bearer " + attackerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));

        mockMvc.perform(get("/api/v1/customers/{id}/addresses", ownerId)
                        .header("Authorization", "Bearer " + attackerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));

        mockMvc.perform(post("/api/v1/customers/{id}/addresses", ownerId)
                        .header("Authorization", "Bearer " + attackerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addressRequest)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));

        mockMvc.perform(put("/api/v1/customers/{id}/addresses/{addressId}", ownerId, addressId)
                        .header("Authorization", "Bearer " + attackerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addressRequest)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));

        mockMvc.perform(delete("/api/v1/customers/{id}/addresses/{addressId}", ownerId, addressId)
                        .header("Authorization", "Bearer " + attackerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));
    }

    @Test
    void adminCanAccessAnotherCustomersProfileAndAddresses() throws Exception {
        String password = "StrongPass@2026";
        String customerEmail = "target." + UUID.randomUUID() + "@shopflow.test";
        String customerId = registerCustomer(customerEmail, password);

        String adminEmail = "admin." + UUID.randomUUID() + "@shopflow.test";
        Customer admin = Customer.builder()
                .email(adminEmail)
                .passwordHash(passwordEncoder.encode(password))
                .firstName("Shop")
                .lastName("Admin")
                .status(AccountStatus.ACTIVE)
                .role(Role.ROLE_ADMIN)
                .build();
        customerRepository.saveAndFlush(admin);

        String adminToken = login(adminEmail, password);

        mockMvc.perform(get("/api/v1/customers/{id}", customerId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(customerId));

        mockMvc.perform(get("/api/v1/customers/{id}/addresses", customerId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    private String registerCustomer(String email, String password) throws Exception {
        CustomerRegistrationRequest request = CustomerRegistrationRequest.builder()
                .email(email)
                .password(password)
                .firstName("Owner")
                .lastName("Customer")
                .build();
        MvcResult result = mockMvc.perform(post("/api/v1/customers/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("id").asText();
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }
}
