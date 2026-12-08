package com.shopflow.product.service.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.shopflow.common.exception.ProductAlreadyExistsException;
import com.shopflow.common.exception.ResourceNotFoundException;
import com.shopflow.product.dto.ProductRequest;
import com.shopflow.product.dto.ProductResponse;
import com.shopflow.product.model.Product;
import com.shopflow.product.repository.ProductRepository;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductServiceImpl productService;

    private ProductRequest validRequest;
    private UUID productId;
    private Product existingProduct;

    @BeforeEach
    void setUp() {
        productId = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);

        validRequest = ProductRequest.builder()
                .sku("sku-100")
                .name("Mechanical Keyboard")
                .description("Tactile wireless keyboard")
                .price(new BigDecimal("129.99"))
                .availableQuantity(15)
                .build();

        existingProduct = Product.builder()
                .id(productId)
                .sku("SKU-100")
                .name("Mechanical Keyboard")
                .description("Tactile wireless keyboard")
                .price(new BigDecimal("129.99"))
                .availableQuantity(15)
                .createdAt(now)
                .updatedAt(now)
                .build();
    }

    @Test
    void createProduct_shouldPersistAndReturnResponse() {
        when(productRepository.existsBySku("SKU-100")).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenReturn(existingProduct);

        ProductResponse response = productService.createProduct(validRequest);

        assertNotNull(response);
        assertEquals(productId, response.getId());
        assertEquals("SKU-100", response.getSku());
        assertEquals(15, response.getAvailableQuantity());
        verify(productRepository).save(any(Product.class));
    }

    @Test
    void createProduct_whenSkuExists_shouldThrowConflictException() {
        when(productRepository.existsBySku("SKU-100")).thenReturn(true);

        assertThrows(ProductAlreadyExistsException.class, () -> productService.createProduct(validRequest));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void getProductById_whenMissing_shouldThrowNotFoundException() {
        when(productRepository.findById(productId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productService.getProductById(productId));
    }

    @Test
    void getAllProducts_shouldReturnMappedPage() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Product> page = new PageImpl<>(List.of(existingProduct), pageable, 1);
        when(productRepository.findAll(pageable)).thenReturn(page);

        Page<ProductResponse> result = productService.getAllProducts(pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals("SKU-100", result.getContent().getFirst().getSku());
    }

    @Test
    void updateProduct_shouldNormalizeFieldsAndFlush() {
        ProductRequest updateRequest = ProductRequest.builder()
                .sku(" sku-200 ")
                .name(" Updated Keyboard ")
                .description(" Updated description ")
                .price(new BigDecimal("149.99"))
                .availableQuantity(20)
                .build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(existingProduct));
        when(productRepository.findBySku("SKU-200")).thenReturn(Optional.empty());
        when(productRepository.saveAndFlush(existingProduct)).thenReturn(existingProduct);

        ProductResponse response = productService.updateProduct(productId, updateRequest);

        assertEquals("SKU-200", response.getSku());
        assertEquals("Updated Keyboard", response.getName());
        assertEquals("Updated description", response.getDescription());
        assertEquals(new BigDecimal("149.99"), response.getPrice());
        assertEquals(20, response.getAvailableQuantity());
        verify(productRepository).saveAndFlush(existingProduct);
    }

    @Test
    void updateProduct_whenSkuBelongsToAnotherProduct_shouldThrowConflictException() {
        Product otherProduct = Product.builder()
                .id(UUID.randomUUID())
                .sku("SKU-200")
                .build();
        ProductRequest updateRequest = ProductRequest.builder()
                .sku("sku-200")
                .name("Updated Keyboard")
                .price(new BigDecimal("149.99"))
                .availableQuantity(20)
                .build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(existingProduct));
        when(productRepository.findBySku("SKU-200")).thenReturn(Optional.of(otherProduct));

        assertThrows(ProductAlreadyExistsException.class, () -> productService.updateProduct(productId, updateRequest));
        verify(productRepository, never()).saveAndFlush(any(Product.class));
    }

    @Test
    void deleteProduct_whenExists_shouldDelete() {
        when(productRepository.findById(productId)).thenReturn(Optional.of(existingProduct));

        productService.deleteProduct(productId);

        verify(productRepository).delete(existingProduct);
    }
}