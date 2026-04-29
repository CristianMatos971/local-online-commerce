package com.localcommerce.backend.dto.order;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record OrderSearchRequestDTO(
        @NotBlank @Email String email,
        @NotBlank String cpf) {
}
