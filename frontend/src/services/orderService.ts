import { apiRequest } from "./api";
import type { Order } from "../types/Order";

export const OrderService = {
    /**
     * Fetch a specific order by its UUID
     */
    async getOrderById(id: string): Promise<Order> {
        if (typeof id !== 'string' || id.includes('[object')) {
            throw new Error("ID de pedido inválido fornecido.");
        }
        return apiRequest<Order>(`/api/orders/${id}`);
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
    async createOrder(orderData: any): Promise<string> {
        // Returns the created order ID
        const response = await apiRequest<any>("/api/orders", {
            method: "POST",
            body: JSON.stringify(orderData),
        });

        return typeof response === 'object' ? response.id : response;
    }
};