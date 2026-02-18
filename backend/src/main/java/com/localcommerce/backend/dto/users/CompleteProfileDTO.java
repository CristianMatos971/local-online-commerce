package com.localcommerce.backend.dto.users;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CompleteProfileDTO(
                @NotBlank(message = "O nome completo é obrigatório") @Size(min = 3, max = 100) String fullName,

                @NotBlank(message = "O CPF é obrigatório") @Pattern(regexp = "^\\d{11}$", message = "O CPF deve conter 11 dígitos") String cpf,

                @NotBlank(message = "O telefone é obrigatório") @Pattern(regexp = "^\\d{10,11}$", message = "Telefone deve ter 10 ou 11 dígitos (apenas números)") String phone,

                @NotBlank(message = "O CEP é obrigatório") @Pattern(regexp = "^\\d{8}$", message = "O CEP deve conter 8 dígitos") String cep,

                @NotBlank(message = "O endereço é obrigatório") String address,

                @NotBlank(message = "O número é obrigatório") String number,

                @NotBlank(message = "A cidade é obrigatória") String city,

                @NotBlank(message = "O estado é obrigatório") @Size(min = 2, max = 2) String state,

                // Optional fields
                String neighborhood,
                String complement) {
}