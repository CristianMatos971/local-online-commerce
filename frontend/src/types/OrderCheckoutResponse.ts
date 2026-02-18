import type { Order } from "./Order";

export interface OrderCheckoutResponse {
    order: Order;
    pixData: PixPayment | null;
}

export interface PixPayment {
    qrCode: string;
    qrCodeBase64: string;
    paymentId: string;
}
