package com.shopflow.customer.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopflow.base.BaseIntegrationTest;
import com.shopflow.customer.dto.AddressRequest;
import com.shopflow.customer.dto.CustomerLoginRequest;
import com.shopflow.customer.dto.CustomerRegistrationRequest;
import com.shopflow.customer.dto.CustomerUpdateRequest;
import com.shopflow.customer.model.AddressType;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@AutoConfigureMockMvc
class CustomerControllerIT extends BaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registerGetUpdateCustomerAndManageAddresses_endToEnd() throws Exception {
        String email = "priya." + UUID.randomUUID() + "@shopflow.test";
        CustomerRegistrationRequest regRequest = CustomerRegistrationRequest.builder()
                .email(email)
                .password("StrongPass@2026")
                .firstName("Priya")
                .lastName("Nair")
                .phoneNumber("+91-9845012345")
                .build();

        MvcResult regResult = mockMvc.perform(post("/api/v1/customers/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(email))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist())
                .andReturn();

        JsonNode regBody = objectMapper.readTree(regResult.getResponse().getContentAsString());
        String customerId = regBody.path("data").path("id").asText();

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(CustomerLoginRequest.builder()
                                .email(email)
                                .password(regRequest.getPassword())
                                .build())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
                .andReturn();
        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(CustomerLoginRequest.builder()
                                .email(email)
                                .password("incorrect-password")
                                .build())))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error.code").value("INVALID_CREDENTIALS"));

        mockMvc.perform(get("/api/v1/customers/{customerId}", customerId))
                .andExpect(status().isUnauthorized());

        // Duplicate registration returns 409 Conflict without leaking the email
        mockMvc.perform(post("/api/v1/customers/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regRequest)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.code").value("CUSTOMER_ALREADY_EXISTS"))
                .andExpect(jsonPath("$.message").value("An account with these details already exists"));

        // Fetch customer profile
        mockMvc.perform(get("/api/v1/customers/{customerId}", customerId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.firstName").value("Priya"));

        // Update customer profile
        CustomerUpdateRequest updateRequest = CustomerUpdateRequest.builder()
                .firstName("Priya")
                .lastName("Nair-Menon")
                .phoneNumber("+91-9845099999")
                .build();

        mockMvc.perform(put("/api/v1/customers/{customerId}", customerId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.lastName").value("Nair-Menon"));

        // Add address
        AddressRequest addressRequest = AddressRequest.builder()
                .addressType(AddressType.SHIPPING)
                .streetLine1("100 Feet Road, Indiranagar")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560038")
                .country("India")
                .isDefault(true)
                .build();

        MvcResult addrResult = mockMvc.perform(post("/api/v1/customers/{customerId}/addresses", customerId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addressRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.city").value("Bengaluru"))
                .andExpect(jsonPath("$.data.isDefault").value(true))
                .andReturn();

        String addressId = objectMapper.readTree(addrResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Update address using PUT
        AddressRequest updateAddressRequest = AddressRequest.builder()
                .streetLine1("100 Feet Road, Updated")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560038")
                .country("India")
                .build();

        mockMvc.perform(put("/api/v1/customers/{customerId}/addresses/{addressId}", customerId, addressId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateAddressRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.streetLine1").value("100 Feet Road, Updated"))
                .andExpect(jsonPath("$.data.addressType").value("SHIPPING"))
                .andExpect(jsonPath("$.data.isDefault").value(true));

        // Add second default address (exercises partial unique index + flush ordering)
        AddressRequest secondAddressRequest = AddressRequest.builder()
                .addressType(AddressType.BILLING)
                .streetLine1("MG Road, Suite 12")
                .city("Bengaluru")
                .state("Karnataka")
                .postalCode("560001")
                .country("India")
                .isDefault(true)
                .build();

        MvcResult secondAddrResult = mockMvc.perform(post("/api/v1/customers/{customerId}/addresses", customerId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(secondAddressRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.isDefault").value(true))
                .andReturn();

        String secondAddressId = objectMapper.readTree(secondAddrResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Delete second address
        mockMvc.perform(delete("/api/v1/customers/{customerId}/addresses/{addressId}", customerId, secondAddressId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // List addresses (first address remains and is no longer default)
        mockMvc.perform(get("/api/v1/customers/{customerId}/addresses", customerId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(addressId))
                .andExpect(jsonPath("$.data[0].isDefault").value(false));

        // Delete address
        mockMvc.perform(delete("/api/v1/customers/{customerId}/addresses/{addressId}", customerId, addressId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void customerCannotReadAnotherCustomersProfile() throws Exception {
        String ownerEmail = "owner." + UUID.randomUUID() + "@shopflow.test";
        String otherEmail = "other." + UUID.randomUUID() + "@shopflow.test";
        String password = "StrongPass@2026";
        String ownerId = registerCustomer(ownerEmail, password);
        String otherId = registerCustomer(otherEmail, password);
        String token = login(ownerEmail, password);

        mockMvc.perform(get("/api/v1/customers/{customerId}", otherId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/customers/{customerId}", ownerId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    private String registerCustomer(String email, String password) throws Exception {
        CustomerRegistrationRequest request = CustomerRegistrationRequest.builder()
                .email(email)
                .password(password)
                .firstName("Test")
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
        CustomerLoginRequest request = CustomerLoginRequest.builder()
                .email(email)
                .password(password)
                .build();
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }
}
