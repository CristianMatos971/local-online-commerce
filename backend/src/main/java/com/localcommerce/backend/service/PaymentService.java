package com.localcommerce.backend.service;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.localcommerce.backend.domain.order.Order;
import com.localcommerce.backend.domain.order.OrderItem;
import com.localcommerce.backend.domain.order.OrderStatus;
import com.localcommerce.backend.domain.product.Product;
import com.localcommerce.backend.dto.order.PixPaymentDTO;
import com.localcommerce.backend.repository.OrderRepository;
import com.localcommerce.backend.repository.ProductRepository;
import com.mercadopago.client.common.IdentificationRequest;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.payment.PaymentCreateRequest;
import com.mercadopago.client.payment.PaymentPayerRequest;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.payment.Payment;

import jakarta.transaction.Transactional;

@Service
public class PaymentService {

    private OrderRepository orderRepository;
    private ProductRepository productRepository;

    private final String notificationUrl;

    public PaymentService(OrderRepository orderRepository, 
                          ProductRepository productRepository,
                          @Value("${mercado-pago.notification-url}") String notificationUrl) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.notificationUrl = notificationUrl;
    }

    public PixPaymentDTO createPixPayment(Order order) {
        try {
            PaymentClient client = new PaymentClient();

            PaymentCreateRequest paymentCreateRequest = PaymentCreateRequest.builder()
                    .transactionAmount(order.getTotal())
                    .description("Pedido #" + order.getId() + " - LocalCommerce")
                    .paymentMethodId("pix")
                    .externalReference(order.getId().toString())
                    .payer(
                            PaymentPayerRequest.builder()
                                    .email(order.getClientEmail())
                                    .firstName(order.getClientName())
                                    .identification(
                                            IdentificationRequest.builder()
                                                    .type("CPF")
                                                    .number(order.getClientCpf())
                                                    .build())
                                    .build())
                    .installments(1)
                    .notificationUrl(notificationUrl)
                    .build();

            Payment payment = client.create(paymentCreateRequest);

            return new PixPaymentDTO(
                    payment.getPointOfInteraction().getTransactionData().getQrCode(),
                    payment.getPointOfInteraction().getTransactionData().getQrCodeBase64(),
                    payment.getId().toString());

        } catch (MPException | MPApiException e) {
            System.err.println("Erro MP: " + e.getMessage());
            throw new RuntimeException("Erro ao processar PIX: " + e.getMessage());
        }
    }

    @Transactional
    public void processWebhook(String paymentId) {
        try {
            PaymentClient client = new PaymentClient();
            Payment payment = client.get(Long.valueOf(paymentId));

            Order order = orderRepository.findByPaymentId(paymentId)
                    .orElseGet(() -> {
                        String orderId = payment.getExternalReference();
                        return orderRepository.findById(UUID.fromString(orderId))
                                .orElseThrow(() -> new RuntimeException("Pedido não encontrado para o ID: " + orderId));
                    });
                    
            String status = payment.getStatus();

            if ("approved".equals(status)) {
                if (order.getStatus() != OrderStatus.PAID) {
                    order.setStatus(OrderStatus.PAID);
                    orderRepository.save(order);
                }
            } else if ("cancelled".equals(status) || "rejected".equals(status)) {
                this.handleCancellation(order);
            }

        } catch (Exception e) {
            throw new RuntimeException("Erro ao processar webhook: " + e.getMessage());
        }
    }

    public PixPaymentDTO getPixPaymentData(String paymentId) {
        try {
            PaymentClient client = new PaymentClient();
            Payment payment = client.get(Long.valueOf(paymentId));

            return new PixPaymentDTO(
                    payment.getPointOfInteraction().getTransactionData().getQrCode(),
                    payment.getPointOfInteraction().getTransactionData().getQrCodeBase64(),
                    payment.getId().toString());
        } catch (MPException | MPApiException e) {
            System.err.println("Erro ao recuperar dados do PIX: " + e.getMessage());
            return null;
        }
    }

    private void handleCancellation(Order order) {
        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.PAID) {
            return;
        }

        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setStock(product.getStock() + item.getQuantity());
            productRepository.save(product);
        }

        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);
    }
}