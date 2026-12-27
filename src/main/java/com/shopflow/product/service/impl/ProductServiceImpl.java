package com.shopflow.product.service.impl;

import com.shopflow.common.exception.ProductAlreadyExistsException;
import com.shopflow.common.exception.ResourceNotFoundException;
import com.shopflow.product.dto.ProductRequest;
import com.shopflow.product.dto.ProductResponse;
import com.shopflow.product.model.Product;
import com.shopflow.product.repository.ProductRepository;
import com.shopflow.product.service.ProductService;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    public ProductServiceImpl(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        String normalizedSku = normalizeSku(request.getSku());
        if (productRepository.existsBySku(normalizedSku)) {
            throw new ProductAlreadyExistsException("Product already exists with SKU: " + normalizedSku);
        }

        Product product = Product.builder()
                .sku(normalizedSku)
                .name(request.getName().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .price(request.getPrice())
                .availableQuantity(request.getAvailableQuantity())
                .build();

        Product saved = productRepository.save(product);
        return toResponse(saved);
    }

    @Override
    public ProductResponse getProductById(UUID id) {
        Product product = findProductOrThrow(id);
        return toResponse(product);
    }

    @Override
    public Page<ProductResponse> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable).map(this::toResponse);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(UUID id, ProductRequest request) {
        Product existing = findProductOrThrow(id);
        String normalizedSku = normalizeSku(request.getSku());

        productRepository.findBySku(normalizedSku)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ProductAlreadyExistsException("Product already exists with SKU: " + normalizedSku);
                });

        existing.setSku(normalizedSku);
        existing.setName(request.getName().trim());
        existing.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        existing.setPrice(request.getPrice());
        existing.setAvailableQuantity(request.getAvailableQuantity());

        Product updated = productRepository.saveAndFlush(existing);
        return toResponse(updated);
    }

    @Override
    @Transactional
    public void deleteProduct(UUID id) {
        Product existing = findProductOrThrow(id);
        productRepository.delete(existing);
    }

    private Product findProductOrThrow(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    private String normalizeSku(String sku) {
        return sku.trim().toUpperCase(Locale.ROOT);
    }

    private ProductResponse toResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .sku(product.getSku())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .availableQuantity(product.getAvailableQuantity())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}