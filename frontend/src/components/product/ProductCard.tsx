import type { Product } from "../../types/Product"
import toast from 'react-hot-toast';

type Props = {
    product: Product
}
export function ProductCard({ product }: Props) {

    const handleAdd = () => {
        // Adding to cart logic


        toast.success(`${product.name} adicionado ao carrinho!`, {
            position: "bottom-right",
            style: { borderRadius: '10px', background: '#333', color: '#fff' }
        });
    };

    return (
        <div
            className="
                bg-white
                border
                rounded-xl
                p-3
                flex flex-col
                h-full
                hover:shadow-md
                transition
            "
        >
            <div className="w-full aspect-square rounded-lg overflow-hidden bg-slate-100">
                <img
                    src={product.imageUrls && product.imageUrls.length > 0
                        ? product.imageUrls[0]
                        : 'assets/produt-placeholder.png'} // Fallback for no image
                    alt={product.name}
                    className="w-full h-full object-cover"
                />
            </div>

            <div className="flex flex-col gap-1 mt-2 flex-1">
                <h3 className="font-semibold text-gray-800 text-sm line-clamp-1">
                    {product.name}
                </h3>

                <p className="text-xs text-gray-500 line-clamp-2">
                    {product.description}
                </p>

                <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="font-bold text-blue-700 text-sm">
                        ${product.price.toFixed(2)}
                    </span>

                    <button
                        onClick={() => handleAdd()}
                        className="
                            text-xs
                            px-3 py-1.5
                            rounded-lg
                            bg-blue-600
                            text-white
                            hover:bg-blue-700
                        "
                    >
                        Add
                    </button>
                </div>
            </div>
        </div>
    )
}
