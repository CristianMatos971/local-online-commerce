package com.localcommerce.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.localcommerce.backend.service.PaymentService;

@RestController
@RequestMapping("/auth/payments")
public class PaymentWebhookController {

    private final PaymentService paymentService;

    public PaymentWebhookController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/webhook")
    public ResponseEntity<Void> handleWebhook(
            @RequestHeader("x-signature") String signature,
            @RequestHeader("x-request-id") String requestId,
            @RequestParam(value = "data.id", required = false) String dataId,
            @RequestParam(value = "id", required = false) String alternateId, // Caso venha apenas como id
            @RequestParam(value = "type", required = false) String type) {

        String finalId = (dataId != null) ? dataId : alternateId;

        if ("payment".equals(type) && finalId != null) {
            try {
                paymentService.processWebhook(signature, requestId, finalId);            } catch (Exception e) {
                System.err.println("Erro ao processar webhook para o pagamento " + finalId + ": " + e.getMessage());
            }
        }

        return ResponseEntity.ok().build();
    }
}