import { useState, useEffect, useCallback } from "react";
import { adminService } from "../services/adminService";
import type { Product } from "../types/Product";
import toast from "react-hot-toast";

export function useAdminProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const fetchProducts = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await adminService.getProducts(page - 1, 10);

            setProducts(response.content || []);
            setTotalPages(response.totalPages || 0);
        } catch (error) {
            toast.error("Erro ao carregar produtos.");
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    }, [page]);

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
        } catch (error: any) {
            toast.error(error.message || "Erro ao deletar produto.");
        }
    };

    return {
        products,
        page,
        totalPages,
        isLoading,
        setPage,
        deleteProduct,
        refresh: fetchProducts
    };
}