import { useEffect, useState, useCallback } from "react"
import type { Product } from "../types/product"
import { productService } from "../services/productService"
import toast from "react-hot-toast"

export interface ProductFilters {
    search: string;
    category: string;
    minPrice: string;
    maxPrice: string;
}

export function useProducts() {
    const [products, setProducts] = useState<Product[]>([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [search, setSearch] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [refreshSignal, setRefreshSignal] = useState(0);

    const [filters, setFilters] = useState<ProductFilters>({
        search: "",
        category: "",
        minPrice: "",
        maxPrice: ""
    })

    const updateFilters = (newFilters: Partial<ProductFilters>) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
        setPage(1);
    }

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);

        productService.getAll({
            page: page,
            pageSize: 15,
            ...filters
        })
            .then(res => {
                if (isMounted) {
                    setProducts(res.content || []);
                    setTotalPages(res.totalPages || 0);
                }
            })
            .catch(err => {
                if (isMounted) toast.error("Erro ao carregar produtos");
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => { isMounted = false };
    }, [page, filters]);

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
        page,
        totalPages,
        isLoading,
        setPage,
        filters,
        updateFilters,
        refresh
    };
}