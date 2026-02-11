package com.localcommerce.backend.repository;

import com.localcommerce.backend.domain.product.Product;
import org.springframework.data.jpa.domain.Specification;
import java.math.BigDecimal;

public class ProductSpecification {

    public static Specification<Product> filterProducts(String query, String category, BigDecimal minPrice,
            BigDecimal maxPrice) {
        return (root, criteriaQuery, cb) -> {
            var p = cb.conjunction();

            if (query != null && !query.isBlank()) {
                p = cb.and(p, cb.or(
                        cb.like(cb.lower(root.get("name")), "%" + query.toLowerCase() + "%"),
                        cb.like(cb.lower(root.get("description")), "%" + query.toLowerCase() + "%")));
            }

            if (category != null && !category.isBlank()) {
                p = cb.and(p, cb.equal(root.get("category"), category));
            }

            if (minPrice != null) {
                p = cb.and(p, cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }

            if (maxPrice != null) {
                p = cb.and(p, cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            return p;
        };
    }
}