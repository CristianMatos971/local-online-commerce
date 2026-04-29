import type { OrderStatus, PaymentMethod } from "../../types/order";

export const formatOrderStatus = (status: OrderStatus | string) => {
    const statusMap: Record<string, string> = {
        'PENDING': 'Aguardando Pagamento',
        'PAID': 'Pagamento Confirmado',
        'SHIPPED': 'Em Rota de Entrega',
        'DELIVERED': 'Entregue',
        'CANCELLED': 'Cancelado'
    };
    return statusMap[status] || status;
};

export const formatPaymentMethod = (method: PaymentMethod | string) => {
    const methodMap: Record<string, string> = {
        'PIX': 'PIX',
        'CASH': 'Dinheiro na Entrega',
        'CARD_ON_DELIVERY': 'Cartão na Entrega'
    };
    return methodMap[method] || method;
};