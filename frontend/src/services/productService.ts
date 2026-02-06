import { apiRequest } from "./api";
import type { Product } from "../types/Product";
import type { PaginationMeta } from "../types/Pagination";

export type ProductResponse = {
    products: Product[];
    meta: PaginationMeta;
};

export const productService = {
    // Fetch products for the Home Page
    getAll: (params: { page: number; pageSize: number; search?: string }) => {
        const query = new URLSearchParams({
            // Subtract 1 because Spring is 0-indexed, but React is 1-indexed
            page: (params.page - 1).toString(),
            size: params.pageSize.toString(),
            ...(params.search && { query: params.search })
        });
        return apiRequest<ProductResponse>(`/api/products?${query}`);
    },

    // Fetch a single product by ID (for Details Page)
    getById: (id: string) => {
        return apiRequest<Product>(`/api/products/${id}`);
    }
};