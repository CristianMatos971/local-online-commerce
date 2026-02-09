import { apiRequest } from "./api";
import type { Product } from "../types/Product";
import type { PaginatedResponse } from "../types/PaginatedResponse";

export const productService = {
    // Fetch products for the Home Page
    getAll: (params: { page: number; pageSize: number; search?: string }) => {
        const query = new URLSearchParams({
            // Sync React (1-indexed) with Spring (0-indexed)
            page: (params.page - 1).toString(),
            size: params.pageSize.toString(),
            ...(params.search && { query: params.search })
        });

        // Use the generic PaginatedResponse we fixed earlier
        return apiRequest<PaginatedResponse<Product>>(`/api/products?${query}`);
    },

    getById: (id: string) => {
        return apiRequest<Product>(`/api/products/${id}`);
    }
};