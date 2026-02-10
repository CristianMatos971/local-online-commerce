package com.localcommerce.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.localcommerce.backend.domain.order.Order;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    // specific user orders
    List<Order> findByUserId(UUID userId);

    @Query("SELECT o FROM orders o LEFT JOIN FETCH o.items WHERE o.user.id = :userId")
    List<Order> findByUserIdWithItems(@Param("userId") UUID userId);

    @Query("SELECT o FROM orders o " +
            "LEFT JOIN FETCH o.items i " +
            "LEFT JOIN FETCH i.product " +
            "WHERE o.id = :id")
    Optional<Order> findByIdWithItems(@Param("id") UUID id);

    @Query("SELECT o FROM orders o " +
            "LEFT JOIN FETCH o.user " +
            "ORDER BY " +
            "CASE o.status " +
            "  WHEN 'PENDING' THEN 1 " +
            "  WHEN 'PAID' THEN 2 " +
            "  WHEN 'SHIPPED' THEN 3 " +
            "  WHEN 'DELIVERED' THEN 4 " +
            "  WHEN 'CANCELLED' THEN 5 " +
            "  ELSE 6 END ASC, " +
            "o.createdAt DESC")
    Page<Order> findAllWithCustomPriority(Pageable pageable);
}