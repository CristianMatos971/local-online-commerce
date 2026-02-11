package com.localcommerce.backend.controller.admin;

import com.localcommerce.backend.domain.order.Order;
import com.localcommerce.backend.domain.order.OrderStatus;
import com.localcommerce.backend.dto.order.OrderResponseDTO;
import com.localcommerce.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    @Autowired
    private OrderService orderService;

    // GET /api/admin/orders -> Paginated list of ALL orders
    @GetMapping
    public ResponseEntity<Page<OrderResponseDTO>> getAllOrders(
            @PageableDefault(size = 10) Pageable pageable,
            @RequestParam(required = false) String customer,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {

        Page<OrderResponseDTO> orders = orderService
                .getAllOrdersPaginated(pageable, customer, status, startDate, endDate)
                .map(OrderResponseDTO::new);

        return ResponseEntity.ok(orders);
    }

    // PATCH /api/admin/orders/{id}/status -> Update order status
    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponseDTO> updateStatus(@PathVariable UUID id, @RequestBody OrderStatus status) {
        Order updatedOrder = orderService.updateStatus(id, status);
        return ResponseEntity.ok(new OrderResponseDTO(updatedOrder));
    }

    // DELETE /api/admin/orders/{id} -> Delete and restore stock
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable UUID id) {
        orderService.deleteOrder(id);
        return ResponseEntity.noContent().build();
    }
}