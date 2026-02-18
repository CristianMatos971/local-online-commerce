package com.localcommerce.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.localcommerce.backend.service.PaymentService;

@RestController
@RequestMapping("/auth/payments")
public class PaymentWebhookController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/webhook")
    public ResponseEntity<Void> handleWebhook(
            @RequestParam(value = "data.id", required = false) String dataId,
            @RequestParam(value = "type", required = false) String type) {

        // Mercado Pago sends various types of notifications, but we're interested in
        // "payment" events
        if ("payment".equals(type) && dataId != null) {
            paymentService.processWebhook(dataId);
        }

        // Important: Always return 200 OK to acknowledge receipt of the webhook, even
        // if we don't process it (to avoid retries from Mercado Pago)
        return ResponseEntity.ok().build();
    }
}