package com.localcommerce.backend.domain.order;

public enum OrderStatus {
    PENDING, // Waiting for payment or preparation
    PAID, // Payment confirmed
    SHIPPED, // Out for delivery
    DELIVERED, // Customer received it
    CANCELLED // Order invalidated
}