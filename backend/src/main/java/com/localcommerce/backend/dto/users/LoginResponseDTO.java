package com.localcommerce.backend.dto.users;

public record LoginResponseDTO(String token, UserResponseDTO user) {
}