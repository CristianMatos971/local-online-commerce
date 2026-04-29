import type { Product } from "../../types/product"
import { ProductCard } from "./ProductCard"

type Props = {
    products: Product[]
}

export function ProductGrid({ products }: Props) {
    return (
        <div className="grid grid-cols-2 gap-2 p-2 md:gap-3 md:grid-cols-3 lg:gap-3 lg:grid-cols-5">
            {products
                .filter((product) => product && (product.id || product.id) && product.name)
                .map((product) => (
                    <ProductCard key={product.id ?? product.id} product={product} />
                ))}
        </div>
    )
}

