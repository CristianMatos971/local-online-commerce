import { apiRequest } from "./api";
import type { Product } from "../types/product";
import type { Order } from "../types/order"; // Assuming Order is actually your OrderResponseDTO
import type { OrderStatus } from "../types/order";
import type { PaginatedResponse } from "../types/paginatedResponse";
import type { OrderCheckoutResponse } from "../types/orderCheckoutResponse";

export const adminService = {
    // --- PRODUCTS ---

    /**
     * Fetch paginated products for admin management
     */
    getProducts: (page: number = 0, size: number = 10) => {
        return apiRequest<PaginatedResponse<Product>>(`/api/products?page=${page}&size=${size}`);
    },

    /**
     * Create a new product with multipart/form-data (image support)
     */
    createProduct: (formData: FormData) => {
        return apiRequest<Product>("/api/admin/products", {
            method: "POST",
            body: formData,
            // Note: apiRequest refactored earlier handles removing Content-Type for FormData
        });
    },

    /**
     * Update an existing product
     */
    updateProduct: (id: string, formData: FormData) => {
        return apiRequest<Product>(`/api/admin/products/${id}`, {
            method: "PUT",
            body: formData,
        });
    },

    /**
     * Remove a product from database
     */
    deleteProduct: (id: string) => {
        return apiRequest<void>(`/api/admin/products/${id}`, {
            method: "DELETE",
        });
    },

    // --- ORDERS ---

    /**
     * Fetch all customer orders (paginated)
     */
    getAllOrders: (
        page: number = 1,
        size: number = 10,
        customer?: string,
        status?: OrderStatus,
        start?: string,
        end?: string
    ) => {
        const query = new URLSearchParams({
            page: (page - 1).toString(),
            size: size.toString(),
            ...(customer && { customer }),
            ...(status && { status }),
            ...(start && { startDate: start }),
            ...(end && { endDate: end })
        });
        return apiRequest<PaginatedResponse<Order>>(`/api/admin/orders?${query}`);
    },

    /**
     * Update order lifecycle status (PENDING, PAID, SHIPPED, etc.)
     * Payload is sent as raw string to match @RequestBody OrderStatus on Backend
     */
    updateOrderStatus: (id: string, status: OrderStatus) => {
        return apiRequest<Order>(`/api/admin/orders/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify(status), // Backend expects the Enum string directly
        });
    },

    /**
     * Fetch detailed information about a specific order
     */
    getOrderDetails: (id: string) => {
        return apiRequest<OrderCheckoutResponse>(`/api/orders/${id}`);
    },

    deleteOrder: (id: string) => {
        return apiRequest<void>(`/api/admin/orders/${id}`, {
            method: "DELETE",
        });
    }
};