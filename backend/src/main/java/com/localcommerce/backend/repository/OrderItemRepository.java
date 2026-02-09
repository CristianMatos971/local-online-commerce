package com.localcommerce.backend.repository;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.localcommerce.backend.domain.order.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, UUID> {

}
