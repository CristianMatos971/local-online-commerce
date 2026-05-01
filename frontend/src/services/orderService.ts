import { apiRequest } from "./api";
import type { Order } from "../types/order";
import type { OrderCheckoutResponse } from "../types/orderCheckoutResponse";
import type { OrderCreatePayload } from "../types/orderRequest";

export type OrderConfig = {
    minOrderValue: number;
};

export const OrderService = {
    /**
     * Fetch a specific order by its UUID (with guest validation)
     */
    async getOrderById(id: string, email?: string, cpf?: string): Promise<OrderCheckoutResponse> {
        if (typeof id !== 'string' || id.includes('[object')) {
            throw new Error("ID de pedido inválido fornecido.");
        }
        
        let url = `/api/orders/${id}`;
        // Only add params if both are provided AND non-empty
        if (email && email.trim() && cpf && cpf.trim()) {
            url += `?email=${encodeURIComponent(email)}&cpf=${encodeURIComponent(cpf)}`;
        }
        
        const response = await apiRequest<OrderCheckoutResponse>(url);
        return response;
    },

    /**
     * Fetch the history of orders for the currently logged-in user
     */
    async getMyOrders(): Promise<Order[]> {
        return apiRequest<Order[]>("/api/orders/my-orders");
    },

    /**
     * Search for guest orders by email and CPF
     */
    async searchGuestOrders(email: string, cpf: string): Promise<Order[]> {
        return apiRequest<Order[]>("/api/orders/search", {
            method: 'POST',
            body: JSON.stringify({ email, cpf })
        });
    },

    /**
     * Get order by tracking token (public access)
     */
    async trackOrderByToken(token: string): Promise<OrderCheckoutResponse> {
        return apiRequest<OrderCheckoutResponse>(`/api/orders/track/${token}`);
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