package com.localcommerce.backend.dto.order;

public record PixPaymentDTO(
        String qrCode, // Copy and Paste Code
        String qrCodeBase64, // Base64 string of the QR code image
        String paymentId // ID of the created payment in Mercado Pago
) {
}