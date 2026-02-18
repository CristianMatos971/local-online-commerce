export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'PIX' | 'CASH' | 'CARD_ON_DELIVERY';

export interface OrderItem {
    productId: string;
    productName: string;
    quantity: number;
    imageUrl: string;
    priceAtPurchase: number; // Unitary price at the time of purchase (for historical accuracy)
}

export interface Order {
    id: string;
    createdAt: string;
    status: OrderStatus;
    paymentMethod: PaymentMethod;
    total: number;

    // Shipping and client info 
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    clientCpf: string;
    address: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    cep: string;
    complement?: string;

    items: OrderItem[];
}