import { apiRequest } from "./api";
import type { Product } from "../types/Product";
import type { PaginatedResponse } from "../types/PaginatedResponse";

export const productService = {
    // Fetch products for the Home Page
    getAll: (params: {
        page: number;
        pageSize: number;
        search?: string;
        category?: string;
        minPrice?: string;
        maxPrice?: string;
    }) => {
        const queryParams: Record<string, string> = {
            // Sync React (1-indexed) with Spring (0-indexed)
            page: (params.page - 1).toString(),
            size: params.pageSize.toString(),
        };

        if (params.search) queryParams.query = params.search;
        if (params.category) queryParams.category = params.category;
        if (params.minPrice) queryParams.minPrice = params.minPrice;
        if (params.maxPrice) queryParams.maxPrice = params.maxPrice;

        const queryString = new URLSearchParams(queryParams).toString();
        return apiRequest<PaginatedResponse<Product>>(`/api/products?${queryString}`);
    },

    getById: (id: string) => {
        return apiRequest<Product>(`/api/products/${id}`);
    }
};