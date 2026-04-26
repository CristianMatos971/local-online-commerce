import type { PaymentMethod } from "./Order";

export type OrderItemRequest = {
    productId: string;
    quantity: number;
};

export type OrderCreatePayload = {
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    clientCpf: string;
    address: string;
    number: string;
    neighborhood?: string;
    city: string;
    state: string;
    cep: string;
    complement?: string;
    paymentMethod: PaymentMethod;
    items: OrderItemRequest[];
};
