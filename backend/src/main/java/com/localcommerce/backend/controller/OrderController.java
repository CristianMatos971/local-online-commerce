package com.localcommerce.backend.controller;

import com.localcommerce.backend.domain.order.Order;
import com.localcommerce.backend.domain.order.OrderStatus;
import com.localcommerce.backend.domain.order.PaymentMethod;
import com.localcommerce.backend.domain.user.User;
import com.localcommerce.backend.dto.order.OrderCheckoutResponseDTO;
import com.localcommerce.backend.dto.order.OrderConfigResponseDTO;
import com.localcommerce.backend.dto.order.OrderRequestDTO;
import com.localcommerce.backend.dto.order.OrderResponseDTO;
import com.localcommerce.backend.dto.order.PixPaymentDTO;
import com.localcommerce.backend.dto.order.OrderSearchRequestDTO;
import com.localcommerce.backend.service.OrderService;
import com.localcommerce.backend.service.PaymentService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private PaymentService paymentService;

    // POST /api/orders -> Criação do pedido
    @PostMapping
    public ResponseEntity<OrderCheckoutResponseDTO> createOrder(@RequestBody @Valid OrderRequestDTO data) {
        OrderCheckoutResponseDTO response = orderService.createOrder(data);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET /api/orders/config -> Configuração pública de pedidos
    @GetMapping("/config")
    public ResponseEntity<OrderConfigResponseDTO> getOrderConfig() {
        return ResponseEntity.ok(new OrderConfigResponseDTO(orderService.getMinOrderValue()));
    }

    // GET /api/orders/my-orders -> Histórico do usuário logado
    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderResponseDTO>> getMyOrders() {
        var auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !(auth.getPrincipal() instanceof User user)) {
            throw new AuthenticationCredentialsNotFoundException("Usuário não autenticado.");
        }

        List<Order> orders = orderService.getOrdersByUser(user);
        List<OrderResponseDTO> response = orders.stream()
                .map(OrderResponseDTO::new)
                .toList();

        return ResponseEntity.ok(response);
    }

    // GET /api/orders/{id}
    @GetMapping("/{id}")
    public ResponseEntity<OrderCheckoutResponseDTO> getOrderById(
            @PathVariable UUID id,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String cpf) {
        
        Order order = orderService.getOrderById(id);
        
        // Verify access permissions
        var auth = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = null;
        
        if (auth != null && auth.getPrincipal() instanceof User user) {
            currentUser = user;
        }
        
        // Validate access: owner only (user or guest with matching email/cpf)
        if (!orderService.hasAccessToOrder(order, currentUser, email, cpf)) {
            throw new AccessDeniedException("Você não tem permissão para acessar este pedido.");
        }
        
        PixPaymentDTO pixData = null;
        if (order.getStatus() == OrderStatus.PENDING &&
                order.getPaymentMethod() == PaymentMethod.PIX &&
                order.getPaymentId() != null) {
            pixData = paymentService.getPixPaymentData(order.getPaymentId());
        }

        return ResponseEntity.ok(new OrderCheckoutResponseDTO(new OrderResponseDTO(order), pixData));
    }

    // POST /api/orders/search -> Buscar pedidos de guest por email e CPF
    @PostMapping("/search")
    public ResponseEntity<List<OrderResponseDTO>> searchGuestOrders(
            @RequestBody @Valid OrderSearchRequestDTO request) {
        
        List<Order> orders = orderService.searchGuestOrders(request.email(), request.cpf());
        List<OrderResponseDTO> response = orders.stream()
                .map(OrderResponseDTO::new)
                .toList();
        
        return ResponseEntity.ok(response);
    }

    // GET /api/orders/track/{token} -> Rastreamento público seguro via token
    @GetMapping("/track/{token}")
    public ResponseEntity<OrderCheckoutResponseDTO> trackOrderByToken(@PathVariable String token) {
        Order order = orderService.getOrderByTrackingToken(token);
        
        PixPaymentDTO pixData = null;
        if (order.getStatus() == OrderStatus.PENDING &&
                order.getPaymentMethod() == PaymentMethod.PIX &&
                order.getPaymentId() != null) {
            pixData = paymentService.getPixPaymentData(order.getPaymentId());
        }
        
        return ResponseEntity.ok(new OrderCheckoutResponseDTO(new OrderResponseDTO(order), pixData));
    }
}