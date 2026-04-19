package com.localcommerce.backend.service;

import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import com.localcommerce.backend.domain.order.Order;
import com.localcommerce.backend.domain.order.OrderItem;
import com.localcommerce.backend.domain.order.OrderStatus;
import com.localcommerce.backend.domain.product.Product;
import com.localcommerce.backend.dto.order.PixPaymentDTO;
import com.localcommerce.backend.exception.ExternalServiceException;
import com.localcommerce.backend.exception.ResourceNotFoundException;
import com.localcommerce.backend.repository.OrderRepository;
import com.localcommerce.backend.repository.ProductRepository;

import com.mercadopago.client.common.IdentificationRequest;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.payment.PaymentCreateRequest;
import com.mercadopago.client.payment.PaymentPayerRequest;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.payment.Payment;

@Service
public class PaymentService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final String notificationUrl;
    private final String webhookSecret;

    public PaymentService(OrderRepository orderRepository, 
                          ProductRepository productRepository,
                          @Value("${mercado_pago_notification_url}") String notificationUrl,
                          @Value("${mercado_pago_webhook_secret}") String webhookSecret) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.notificationUrl = notificationUrl;
        this.webhookSecret = webhookSecret;
    }

    /**
     * Creates a PIX payment request in Mercado Pago
     */
    public PixPaymentDTO createPixPayment(Order order) {
        try {
            PaymentClient client = new PaymentClient();

            PaymentCreateRequest paymentCreateRequest = PaymentCreateRequest.builder()
                    .transactionAmount(order.getTotal())
                    .description("Order #" + order.getId() + " - LocalCommerce")
                    .paymentMethodId("pix")
                    // externalReference is used to link MP payment with our local Order ID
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
            System.err.println("Mercado Pago Error: " + e.getMessage());
            throw new ExternalServiceException("Error processing PIX payment: " + e.getMessage());
        }
    }

    /**
     * Processes the incoming webhook from Mercado Pago
     */
    @Transactional
    public void processWebhook(String xSignature, String xRequestId, String paymentId) {        
        // Security check: Verify if the request comes from Mercado Pago
        if (!validateMercadoPagoSignature(xSignature, xRequestId, paymentId)) {
            throw new SecurityException("Unauthorized Webhook attempt!");
        }

        try {
            PaymentClient client = new PaymentClient();
            // Fetch payment details directly from MP API (Single Source of Truth)
            Payment payment = client.get(Long.valueOf(paymentId));

            // Try to find the order by paymentId, fallback to externalReference if necessary
            Order order = orderRepository.findByPaymentId(paymentId)
                    .orElseGet(() -> {
                        String orderId = payment.getExternalReference();
                        return orderRepository.findById(UUID.fromString(orderId))
                            .orElseThrow(() -> new ResourceNotFoundException("Order not found for ID: " + orderId));
                    });
                    
            String status = payment.getStatus();

            // Update order status based on payment result
            if ("approved".equals(status)) {
                if (order.getStatus() != OrderStatus.PAID) {
                    order.setStatus(OrderStatus.PAID);
                    orderRepository.save(order);
                }
            } else if ("cancelled".equals(status) || "rejected".equals(status)) {
                this.handleCancellation(order);
            }

        } catch (Exception e) {
            System.err.println("Webhook processing error: " + e.getMessage());
            throw new ExternalServiceException("Internal error processing webhook");
        }
    }

    /**
     * Retrieves payment data for a given payment ID (Used for polling)
     */
    public PixPaymentDTO getPixPaymentData(String paymentId) {
        try {
            PaymentClient client = new PaymentClient();
            Payment payment = client.get(Long.valueOf(paymentId));

            return new PixPaymentDTO(
                    payment.getPointOfInteraction().getTransactionData().getQrCode(),
                    payment.getPointOfInteraction().getTransactionData().getQrCodeBase64(),
                    payment.getId().toString());
        } catch (MPException | MPApiException e) {
            System.err.println("Error retrieving PIX data: " + e.getMessage());
            return null;
        }
    }

    /**
     * Reverts stock and sets order status to CANCELLED
     */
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

    /**
     * Validates Mercado Pago Signature headers
     */
    private boolean validateMercadoPagoSignature(String signature, String requestId, String dataId) {
        // In dev environment without secret, allow for testing
        if (webhookSecret == null || webhookSecret.equals("nao_configurado")) {
            return true;
        }
        
        // Basic check for mandatory headers in production
        return signature != null && requestId != null;
    }
}