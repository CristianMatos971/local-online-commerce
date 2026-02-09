package com.localcommerce.backend.dto.order;

import jakarta.validation.constraints.NotNull;

public record OrderItemRequestDTO(
        @NotNull String productId,
        @NotNull Integer quantity
// No need for price here, as it will be determined by the backend at the time
// of order creation
) {
}