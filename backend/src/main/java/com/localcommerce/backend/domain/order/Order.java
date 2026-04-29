package com.localcommerce.backend.domain.order;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.security.MessageDigest;
import java.util.Base64;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.localcommerce.backend.domain.user.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Table(name = "orders")
@Entity(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Optional relationship - if order is placed by guest user, id will be null
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = true)
    private User user;

    private LocalDateTime createdAt;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod; // PIX, CASH, CARD_ON_DELIVERY

    @Enumerated(EnumType.STRING)
    private OrderStatus status; // PENDING, PAID, SHIPPED, DELIVERED, CANCELLED

    private BigDecimal total;

    @Column(name = "payment_id")
    private String paymentId; // For PIX payments, store the Mercado Pago payment ID to check status later

    @Column(unique = true, nullable = true)
    private String trackingToken; // Secure token for public order tracking (guests)

    // Shipping details
    private String clientName;
    private String clientEmail;
    private String clientPhone;
    private String clientCpf;
    private String address;
    private String number;
    private String neighborhood;
    private String city;
    private String state;
    private String cep;
    private String complement;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    @JsonManagedReference // Handles JSON serialization to prevent infinite recursion
    private List<OrderItem> items;

    // Generate secure tracking token for guest orders
    public void generateTrackingToken() {
        try {
            String input = this.id + "|" + this.clientEmail + "|" + System.currentTimeMillis();
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes());
            this.trackingToken = Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar tracking token", e);
        }
    }
}