package com.shopflow.product.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopflow.base.BaseIntegrationTest;
import com.shopflow.product.dto.ProductRequest;
import com.shopflow.product.repository.ProductRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@AutoConfigureMockMvc
class ProductControllerIT extends BaseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @BeforeEach
    void setUp() {
        productRepository.deleteAll();
    }

    @Test
    void createGetUpdateDeleteProduct_endToEnd() throws Exception {
        ProductRequest createRequest = ProductRequest.builder()
                .sku("LAPTOP-PRO-16")
                .name("Pro Laptop 16")
                .description("16-inch workstation")
                .price(new BigDecimal("1999.00"))
                .availableQuantity(10)
                .build();

        MvcResult createResult = mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sku").value("LAPTOP-PRO-16"))
                .andExpect(jsonPath("$.data.availableQuantity").value(10))
                .andReturn();

        JsonNode createdBody = objectMapper.readTree(createResult.getResponse().getContentAsString());
        String id = createdBody.path("data").path("id").asText();

        mockMvc.perform(get("/api/v1/products/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Pro Laptop 16"));

        ProductRequest updateRequest = ProductRequest.builder()
                .sku("LAPTOP-PRO-16")
                .name("Pro Laptop 16 Updated")
                .description("Updated workstation")
                .price(new BigDecimal("1899.00"))
                .availableQuantity(8)
                .build();

        mockMvc.perform(put("/api/v1/products/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.price").value(1899.0))
                .andExpect(jsonPath("$.data.availableQuantity").value(8));

        mockMvc.perform(delete("/api/v1/products/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/v1/products/{id}", id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void createProduct_whenInvalidPayload_shouldReturnBadRequest() throws Exception {
        String invalidJson = """
                {
                  "sku": "",
                  "name": "",
                  "price": -5.00,
                  "availableQuantity": -1
                }
                """;

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    void createProduct_whenDuplicateSku_shouldReturnConflict() throws Exception {
        ProductRequest request = ProductRequest.builder()
                .sku("dup-sku-01")
                .name("Duplicate Check Product")
                .description("Testing conflict handling")
                .price(new BigDecimal("99.50"))
                .availableQuantity(3)
                .build();

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error.code").value("PRODUCT_ALREADY_EXISTS"));
    }

    @Test
    void getAllProducts_shouldReturnPaginatedResults() throws Exception {
        ProductRequest request = ProductRequest.builder()
                .sku("page-sku-01")
                .name("Paginated Product")
                .description("Supports page listing")
                .price(new BigDecimal("49.00"))
                .availableQuantity(12)
                .build();

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/products").param("page", "0").param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].sku").value("PAGE-SKU-01"));
    }
}