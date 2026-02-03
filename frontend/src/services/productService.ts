
import type { Product } from "../types/Product"
import type { PaginatedResponse } from "../types/PaginatedResponse"
import { fakeDelay } from "./api"


// Simulated product database -- FOR NOW: NO api/backend calls


const PRODUCTS: Product[] = Array.from({ length: 42 }).map((_, i) => ({
    id: String(i + 1),
    name: `Produto ${i + 1}`,
    description: "Descrição do produto",
    price: 50 + i * 3,
    imageUrl: "assets/product-placeholder.png",
    category: i % 2 === 0 ? "Tech" : "Home",
    stock: 10,
    createdAt: new Date().toISOString()
}))

type FetchProductsParams = {
    page: number
    pageSize: number
    search?: string
}

export async function fetchProducts(
    params: FetchProductsParams
): Promise<PaginatedResponse<Product>> {

    await fakeDelay()

    const { page, pageSize, search } = params

    const filtered = search
        ? PRODUCTS.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.category.toLowerCase().includes(search.toLowerCase())
        )
        : PRODUCTS

    const start = (page - 1) * pageSize
    const end = start + pageSize

    return {
        data: filtered.slice(start, end),
        meta: {
            page,
            size: pageSize,
            totalItems: filtered.length,
            totalPages: Math.ceil(filtered.length / pageSize)
        }
    }
}
