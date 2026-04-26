package com.localcommerce.backend.dto.order;

import java.math.BigDecimal;

public record OrderConfigResponseDTO(BigDecimal minOrderValue) {
}