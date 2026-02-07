import { apiRequest } from "./api";
import type { Product } from "../types/Product";

export const adminService = {
    // Create product (Receives FormData due to Images)
    createProduct: (formData: FormData) => {
        return apiRequest<Product>("/api/admin/products", {
            method: "POST",
            body: formData,
        });
    },

    // Update product
    updateProduct: (id: string, formData: FormData) => {
        return apiRequest<Product>(`/api/admin/products/${id}`, {
            method: "PUT",
            body: formData,
        });
    },

    // Delete product
    deleteProduct: (id: string) => {
        return apiRequest<void>(`/api/admin/products/${id}`, {
            method: "DELETE",
        });
    },

    // Fetch orders (Future implementation)
    getOrders: () => {
        return apiRequest<any[]>("/api/admin/orders");
    }
};