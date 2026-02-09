package com.localcommerce.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.localcommerce.backend.domain.order.Order;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    // specific user orders
    List<Order> findByUserId(UUID userId);

    @Query("SELECT o FROM orders o LEFT JOIN FETCH o.items WHERE o.user.id = :userId")
    List<Order> findByUserIdWithItems(UUID userId);

    @Query("""
                SELECT o FROM orders o
                JOIN FETCH o.items i
                JOIN FETCH i.product
                WHERE o.id = :id
            """)
    Optional<Order> findByIdWithItems(UUID id);
}