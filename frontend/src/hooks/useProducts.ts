import { useEffect, useState, useCallback } from "react"
import type { Product } from "../types/Product"
import { productService } from "../services/productService"
import toast from "react-hot-toast"

export function useProducts() {
    const [products, setProducts] = useState<Product[]>([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [search, setSearch] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [refreshSignal, setRefreshSignal] = useState(0);

    const refresh = () => setRefreshSignal(prev => prev + 1);

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);

        productService.getAll({ page, pageSize: 10, search })
            .then(res => {
                if (isMounted) {
                    setProducts(res.content || []);
                    setTotalPages(res.totalPages || 0);
                }
            })
            .catch(err => {
                if (isMounted) toast.error("Erro ao carregar produtos");
                console.error(err);
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => { isMounted = false };
    }, [page, search, refreshSignal]);

    return {
        products,
        page, // Return current page
        totalPages, // Return total pages for your Pagination component
        isLoading,
        setPage,
        setSearch,
        search,
        refresh
    };
}