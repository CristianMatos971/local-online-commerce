package com.localcommerce.backend.dto.users;

import com.localcommerce.backend.domain.user.User;
import com.localcommerce.backend.domain.user.UserRole;
import java.util.UUID;

public record UserResponseDTO(
                UUID id,
                String email,
                String cpf,
                String fullName,
                String phone,
                String cep,
                String address,
                String number,
                String neighborhood,
                String city,
                String state,
                String complement,
                UserRole role,
                boolean profileComplete) {

        public UserResponseDTO(User user) {
                this(
                                user.getId(),
                                user.getEmail(),
                                user.getCpf(),
                                user.getFullName(),
                                user.getPhone(),
                                user.getCep(),
                                user.getAddress(),
                                user.getNumber(),
                                user.getNeighborhood(),
                                user.getCity(),
                                user.getState(),
                                user.getComplement(),
                                user.getRole(),
                                user.isProfileComplete());
        }
}