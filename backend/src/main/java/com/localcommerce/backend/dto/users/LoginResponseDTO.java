package com.localcommerce.backend.dto.users;

public record LoginResponseDTO(String token, String role, boolean profileComplete) {
}