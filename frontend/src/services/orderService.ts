import { apiRequest } from "./api";
import type { Order } from "../types/order";
import type { OrderCheckoutResponse } from "../types/orderCheckoutResponse";
import type { OrderCreatePayload } from "../types/orderRequest";

export type OrderConfig = {
    minOrderValue: number;
};

export const OrderService = {
    /**
     * Fetch a specific order by its UUID
     */
    async getOrderById(id: string): Promise<OrderCheckoutResponse> {
        if (typeof id !== 'string' || id.includes('[object')) {
            throw new Error("ID de pedido inválido fornecido.");
        }
        const response = await apiRequest<OrderCheckoutResponse>(`/api/orders/${id}`);

        return response;
    },

    /**
     * Fetch the history of orders for the currently logged-in user
     */
    async getMyOrders(): Promise<Order[]> {
        return apiRequest<Order[]>("/api/orders/my-orders");
    },

    /**
     * Create a new order (Guest or Auth)
     */
    createOrder: async (payload: OrderCreatePayload): Promise<OrderCheckoutResponse> => {
        const response = await apiRequest<OrderCheckoutResponse>('/api/orders', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        return response;
    },

    /**
     * Fetch public order configuration values
     */
    getOrderConfig: async (): Promise<OrderConfig> => {
        return apiRequest<OrderConfig>("/api/orders/config");
    },
};