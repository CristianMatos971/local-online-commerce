package com.localcommerce.backend.dto.order;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import com.localcommerce.backend.domain.order.Order;

public record OrderResponseDTO(
        UUID id,
        LocalDateTime createdAt,
        String status,
        BigDecimal total,
        String paymentMethod,
        List<OrderItemDTO> items,

        String clientName,
        String clientEmail,
        String clientPhone,
        String clientCpf,

        String address,
        String number,
        String neighborhood,
        String city,
        String state,
        String cep,
        String complement) {

    public OrderResponseDTO(Order order) {
        this(
                order.getId(),
                order.getCreatedAt(),
                order.getStatus().name(),
                order.getTotal(),
                order.getPaymentMethod().name(),
                order.getItems().stream().map(OrderItemDTO::new).toList(),

                order.getClientName(),
                order.getClientEmail(),
                order.getClientPhone(),
                order.getClientCpf(),

                order.getAddress(),
                order.getNumber(),
                order.getNeighborhood(),
                order.getCity(),
                order.getState(),
                order.getCep(),
                order.getComplement());
    }
}