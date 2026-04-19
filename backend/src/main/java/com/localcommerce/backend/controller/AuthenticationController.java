package com.localcommerce.backend.controller;

import com.localcommerce.backend.domain.user.*;
import com.localcommerce.backend.dto.users.AuthenticationDTO;
import com.localcommerce.backend.dto.users.CompleteProfileDTO;
import com.localcommerce.backend.dto.users.LoginResponseDTO;
import com.localcommerce.backend.dto.users.RegisterDTO;
import com.localcommerce.backend.dto.users.UserResponseDTO;
import com.localcommerce.backend.exception.ConflictException;
import com.localcommerce.backend.service.auth.TokenService;
import com.localcommerce.backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthenticationController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TokenService tokenService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@RequestBody @Valid AuthenticationDTO data) {
        var usernamePassword = new UsernamePasswordAuthenticationToken(data.email(), data.password());
        var auth = this.authenticationManager.authenticate(usernamePassword);
        var user = (User) auth.getPrincipal();
        var token = tokenService.generateToken(user);

        return ResponseEntity.ok(new LoginResponseDTO(token, new UserResponseDTO(user)));
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponseDTO> register(@RequestBody @Valid RegisterDTO data) {
        if (this.userRepository.findByEmail(data.email()) != null) {
            throw new ConflictException("E-mail já cadastrado.");
        }

        String encryptedPassword = new BCryptPasswordEncoder().encode(data.password());

        User newUser = new User(data.email(), encryptedPassword, UserRole.USER);
        this.userRepository.save(newUser);

        var token = tokenService.generateToken(newUser);

        // returns token, meaning that after a successful registration, the user is
        // automatically logged in
        return ResponseEntity.ok(new LoginResponseDTO(token, new UserResponseDTO(newUser)));
    }

    @PatchMapping("/complete-profile")
    public ResponseEntity<Void> completeProfile(@RequestBody @Valid CompleteProfileDTO data) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) auth.getPrincipal();

        // Update database with new profile information
        user.setFullName(data.fullName());
        user.setCpf(data.cpf());
        user.setPhone(data.phone());
        user.setCep(data.cep());
        user.setAddress(data.address());
        user.setNumber(data.number());
        user.setNeighborhood(data.neighborhood());
        user.setCity(data.city());
        user.setState(data.state());
        user.setComplement(data.complement());

        this.userRepository.save(user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponseDTO> getMe() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getPrincipal().equals("anonymousUser")) {
            throw new AuthenticationCredentialsNotFoundException("Usuário não autenticado.");
        }
        User user = (User) auth.getPrincipal();

        return ResponseEntity.ok(new UserResponseDTO(user));
    }
}