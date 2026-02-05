import { useEffect, useState } from "react"
import type { Product } from "../types/Product"
import type { PaginationMeta } from "../types/Pagination"
import { productService } from "../services/productService"
import toast from "react-hot-toast"

export function useProducts() {
    const [products, setProducts] = useState<Product[]>([])
    const [meta, setMeta] = useState<PaginationMeta | null>(null)
    const [page, setPage] = useState(1)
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
                    const responseData = res as any;
                    setProducts(responseData.products || []);
                    setMeta({
                        page: responseData.currentPage + 1,
                        pageSize: 10,
                        totalItems: responseData.totalItems,
                        totalPages: responseData.totalPages
                    });
                }
                console.log("Fetched products:", res);
            })
            .catch(err => {
                toast.error("API Error:", err);
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        return () => { isMounted = false };
    }, [page, search, refreshSignal]);

    return { products, meta, isLoading, setPage, setSearch, search, refresh };
}