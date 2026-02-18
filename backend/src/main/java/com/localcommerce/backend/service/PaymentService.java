package com.localcommerce.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.localcommerce.backend.domain.order.Order;
import com.localcommerce.backend.domain.order.OrderStatus;
import com.localcommerce.backend.dto.order.PixPaymentDTO;
import com.localcommerce.backend.repository.OrderRepository;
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

    @Autowired
    private OrderRepository orderRepository;

    public PixPaymentDTO createPixPayment(Order order) {
        try {
            PaymentClient client = new PaymentClient();

            PaymentCreateRequest paymentCreateRequest = PaymentCreateRequest.builder()
                    .transactionAmount(order.getTotal())
                    .description("Pedido #" + order.getId() + " - LocalCommerce")
                    .paymentMethodId("pix")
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
                    // Notifications to your backend when the payment status changes
                    // now we will use ngrok to expose our local server, but in production you
                    // should use your actual domain
                    .notificationUrl("https://unentreating-desirae-uninfusing.ngrok-free.dev/auth/payments/webhook")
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
        System.out.println(">>> Iniciando processamento do ID: " + paymentId);
        try {
            // search for the payment in Mercado Pago to get the latest status
            PaymentClient client = new PaymentClient();
            Payment payment = client.get(Long.valueOf(paymentId));

            System.out.println(">>> Status no Mercado Pago: " + payment.getStatus());

            // Using pending status as approved status for testing, in production you should
            // check for "approved" status
            // TODO: CRITICAL! Change this to "approved" before going to production
            // if ("approved".equals(payment.getStatus()) ||
            // "pending".equals(payment.getStatus())) {
            if ("approved".equals(payment.getStatus()) || "pending".equals(payment.getStatus())
                    || "in_process".equals(payment.getStatus())) {
                // Find the order associated with this payment ID
                Order order = orderRepository.findByPaymentId(paymentId)
                        .orElseThrow(() -> new RuntimeException("Ordem não encontrada para o pagamento: " + paymentId));

                if (order.getStatus() != OrderStatus.PAID) {
                    order.setStatus(OrderStatus.PAID);
                    orderRepository.save(order);
                    System.out.println("Pedido #" + order.getId() + " confirmado via PIX!");
                }
            }
        } catch (MPApiException e) {
            System.err.println("Causa do Erro MP: " + e.getApiResponse().getContent());
            System.err.println("Status Code: " + e.getApiResponse().getStatusCode());
            throw new RuntimeException("Erro Mercado Pago: " + e.getApiResponse().getContent());
        } catch (MPException e) {
            e.printStackTrace();
            throw new RuntimeException("Erro SDK: " + e.getMessage());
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
}