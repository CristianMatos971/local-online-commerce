package com.localcommerce.backend.dto.order;

public record OrderCheckoutResponseDTO(
        OrderResponseDTO order,
        PixPaymentDTO pixData) {
}