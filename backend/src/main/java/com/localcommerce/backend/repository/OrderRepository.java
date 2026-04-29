package com.localcommerce.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.localcommerce.backend.domain.order.Order;

public interface OrderRepository extends JpaRepository<Order, UUID>, JpaSpecificationExecutor<Order> {
        List<Order> findByUserId(UUID userId);

        @Query("SELECT o FROM orders o LEFT JOIN FETCH o.items WHERE o.user.id = :userId")
        List<Order> findByUserIdWithItems(@Param("userId") UUID userId);

        @Query("SELECT o FROM orders o " +
                        "LEFT JOIN FETCH o.items i " +
                        "LEFT JOIN FETCH i.product " +
                        "WHERE o.paymentId = :paymentId")
        Optional<Order> findByPaymentIdWithItems(@Param("paymentId") String paymentId);

        @Query("SELECT o FROM orders o LEFT JOIN FETCH o.items i LEFT JOIN FETCH i.product WHERE o.id = :id")
        Optional<Order> findByIdWithItems(@Param("id") UUID id); // Real unique Order ID

        Optional<Order> findByPaymentId(String paymentId);

        @Query("SELECT o FROM orders o WHERE LOWER(o.clientEmail) = LOWER(:email) AND o.clientCpf = :cpf AND o.user IS NULL")
        List<Order> findByClientEmailAndClientCpfGuest(@Param("email") String email, @Param("cpf") String cpf);

        @Query("SELECT o FROM orders o LEFT JOIN FETCH o.items i LEFT JOIN FETCH i.product WHERE o.trackingToken = :token")
        Optional<Order> findByTrackingTokenWithItems(@Param("token") String token);
}