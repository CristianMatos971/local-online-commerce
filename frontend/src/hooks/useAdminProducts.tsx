import { useState, useEffect, useCallback } from "react";
import { adminService } from "../services/adminService";
import type { Product } from "../types/product";
import toast from "react-hot-toast";
import { productService } from "../services/productService";

export function useAdminProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const [filters, setFilters] = useState({
        search: "",
        category: "",
        minPrice: "",
        maxPrice: ""
    });

    const fetchProducts = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await productService.getAll({
                page: page,
                pageSize: 10,
                ...filters
            });

            setProducts(response.content || []);
            setTotalPages(response.totalPages || 0);
        } catch (error) {
            toast.error("Erro ao carregar produtos.");
        } finally {
            setIsLoading(false);
        }
    }, [page, filters]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const deleteProduct = async (id: string) => {
        if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;

        try {
            await adminService.deleteProduct(id);
            toast.success("Produto removido!");

            // If it's the last item on the page, move back one page
            if (products.length === 1 && page > 1) {
                setPage(prev => prev - 1);
            } else {
                fetchProducts();
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Erro ao deletar produto.";
            toast.error(message);
        }
    };

    return {
        products,
        page,
        totalPages,
        isLoading,
        setPage,
        deleteProduct,
        refresh: fetchProducts,
        filters,
        setFilters,
    };
}