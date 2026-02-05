package com.localcommerce.backend.mapper;

import com.localcommerce.backend.domain.product.Product;
import com.localcommerce.backend.domain.product.ProductImage;
import com.localcommerce.backend.dto.product.ProductResponseDTO;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class ProductMapper {

    public ProductResponseDTO toDTO(Product product) {
        if (product == null)
            return null;

        List<String> urls = product.getImages().stream()
                .map(ProductImage::getImageUrl)
                .collect(Collectors.toList());

        return createDTO(product, urls);
    }

    public ProductResponseDTO toMinDTO(Product product) {
        if (product == null)
            return null;

        String primaryUrl = product.getImages().stream()
                .filter(ProductImage::isPrimary)
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElseGet(() -> product.getImages().isEmpty()
                        ? null
                        : product.getImages().get(0).getImageUrl());

        List<String> singleUrlList = primaryUrl != null ? List.of(primaryUrl) : List.of();

        return createDTO(product, singleUrlList);
    }

    public List<ProductResponseDTO> toMinDTOList(List<Product> products) {
        return products.stream()
                .map(this::toMinDTO)
                .collect(Collectors.toList());
    }

    private ProductResponseDTO createDTO(Product product, List<String> urls) {
        return new ProductResponseDTO(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getCategory(),
                product.getStock(),
                urls);
    }
}