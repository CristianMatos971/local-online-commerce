import { useEffect, useState } from "react"
import type { Product } from "../types/Product"
import type { PaginationMeta } from "../types/Pagination"
import { fetchProducts } from "../services/productService"

export function useProducts() {
    const [products, setProducts] = useState<Product[]>([])
    const [meta, setMeta] = useState<PaginationMeta | null>(null)
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState("")
    const pageSize = 10
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        fetchProducts({ page, pageSize, search })
            .then(res => {
                setProducts(res.data)
                setMeta(res.meta)
            })
    }, [page, search])

    return {
        products,
        meta,
        isLoading,
        setPage,
        setSearch,
        search
    }
}
