package com.localcommerce.backend.dto.product;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record ProductResponseDTO(
                UUID id,
                String name,
                String description,
                BigDecimal price,
                Integer stock,
                String category,
                List<String> imageUrls // Simplified for the frontend
) {
}