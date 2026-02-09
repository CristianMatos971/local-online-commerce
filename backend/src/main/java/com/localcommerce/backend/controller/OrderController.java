package com.localcommerce.backend.controller;

import com.localcommerce.backend.domain.order.Order;
import com.localcommerce.backend.domain.user.User;
import com.localcommerce.backend.dto.order.OrderRequestDTO;
import com.localcommerce.backend.dto.order.OrderResponseDTO;
import com.localcommerce.backend.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // POST /api/orders -> Criação do pedido
    @PostMapping
    public ResponseEntity<OrderResponseDTO> createOrder(@RequestBody @Valid OrderRequestDTO data) {
        Order order = orderService.createOrder(data);
        return ResponseEntity.status(HttpStatus.CREATED).body(new OrderResponseDTO(order));
    }

    // GET /api/orders/my-orders -> Histórico do usuário logado
    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderResponseDTO>> getMyOrders() {
        var auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !(auth.getPrincipal() instanceof User user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<Order> orders = orderService.getOrdersByUser(user);
        List<OrderResponseDTO> response = orders.stream()
                .map(OrderResponseDTO::new)
                .toList();

        return ResponseEntity.ok(response);
    }

    // GET /api/orders/{id}
    @GetMapping("/{id}")
    public ResponseEntity<OrderResponseDTO> getOrderById(@PathVariable UUID id) {
        Order order = orderService.getOrderById(id);
        return ResponseEntity.ok(new OrderResponseDTO(order));
    }
}