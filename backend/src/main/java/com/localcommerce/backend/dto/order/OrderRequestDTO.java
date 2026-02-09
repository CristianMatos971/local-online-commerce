package com.localcommerce.backend.dto.order;

import com.localcommerce.backend.domain.order.PaymentMethod;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record OrderRequestDTO(
                // Client info (from deliveryData in React)
                @NotBlank String clientName,
                @NotBlank @Email String clientEmail,
                @NotBlank String clientPhone,
                @NotBlank String address,
                @NotBlank String number,
                @NotBlank String city,
                @NotBlank String state,
                @NotBlank String cep,
                // Optional fields
                String neighborhood,
                String complement,

                @NotNull PaymentMethod paymentMethod,

                // List of products (from cart in React)
                @NotEmpty List<OrderItemRequestDTO> items) {
}
