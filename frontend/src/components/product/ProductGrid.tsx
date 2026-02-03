import type { Product } from "../../types/Product"
import { ProductCard } from "./ProductCard"

type Props = {
    products: Product[]
}

export function ProductGrid({ products }: Props) {
    return (
        <div
            className="
                grid
                grid-cols-2
                gap-4
                sm:grid-cols-3
                md:grid-cols-4
                lg:grid-cols-5
            "
        >
            {products.map(product => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    )
}

