package com.localcommerce.backend.dto.order;

import java.math.BigDecimal;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.localcommerce.backend.domain.order.OrderItem;

public record OrderItemDTO(
        @JsonProperty("productId") UUID productId,
        String productName,
        Integer quantity,
        BigDecimal priceAtPurchase,
        String imageUrl) {
    public OrderItemDTO(OrderItem item) {
        this(
                item.getProduct() != null ? item.getProduct().getId() : null,
                item.getProduct().getName(),
                item.getQuantity(),
                item.getPriceAtPurchase(),
                item.getProduct().getMainImageUrl());
    }
}