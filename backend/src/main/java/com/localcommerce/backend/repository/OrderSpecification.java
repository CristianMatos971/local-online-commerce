package com.localcommerce.backend.repository;

import com.localcommerce.backend.domain.order.Order;
import com.localcommerce.backend.domain.order.OrderStatus;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

public class OrderSpecification {

    public static Specification<Order> filterOrders(String customer, OrderStatus status, LocalDate startDate,
            LocalDate endDate) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Filter by name or email
            if (customer != null && !customer.isBlank()) {
                String searchItem = "%" + customer.toLowerCase() + "%";
                Predicate nameLike = cb.like(cb.lower(root.get("clientName")), searchItem);
                Predicate emailLike = cb.like(cb.lower(root.get("clientEmail")), searchItem);
                predicates.add(cb.or(nameLike, emailLike));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), startDate.atStartOfDay()));
            }

            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), endDate.atTime(LocalTime.MAX)));
            }

            query.orderBy(
                    cb.asc(
                            cb.selectCase()
                                    .when(cb.equal(root.get("status"), OrderStatus.PENDING), 1)
                                    .when(cb.equal(root.get("status"), OrderStatus.PAID), 2)
                                    .when(cb.equal(root.get("status"), OrderStatus.SHIPPED), 3)
                                    .when(cb.equal(root.get("status"), OrderStatus.DELIVERED), 4)
                                    .when(cb.equal(root.get("status"), OrderStatus.CANCELLED), 5)
                                    .otherwise(6)),
                    cb.desc(root.get("createdAt")));

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}