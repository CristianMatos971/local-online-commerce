import { Link } from "react-router-dom"; // Importar o Link
import type { Product } from "../../types/Product";
import toast from 'react-hot-toast';
import { useCart } from "../../context/CartContext";

type Props = {
    product: Product
}

export function ProductCard({ product }: Props) {
    const { addToCart } = useCart();
    const PLACEHOLDER = '/assets/placeholder.png';

    const displayImage = product.imageUrls && product.imageUrls.length > 0
        ? product.imageUrls[0]
        : PLACEHOLDER;

    const handleAdd = (e: React.MouseEvent) => {
        e.preventDefault(); // Stops add button to redirect to details page
        e.stopPropagation(); // Prevents the click from bubbling up to the Link

        addToCart(product, 1);

        toast.success(`${product.name} adicionado ao carrinho!`, {
            position: "bottom-right",
            style: { borderRadius: '10px', background: '#333', color: '#fff' }
        });
    };

    return (
        <Link
            to={`/product/${product.id}`}
            className="bg-white border rounded-xl p-3 flex flex-col h-full hover:shadow-md hover:border-blue-200 transition group"
        >
            <div className="w-full aspect-square rounded-lg overflow-hidden bg-slate-100">
                <img
                    src={displayImage}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
            </div>

            <div className="flex flex-col gap-1 mt-2 flex-1">
                <h3 className="font-semibold text-gray-800 text-sm line-clamp-1 group-hover:text-blue-600 transition">
                    {product.name}
                </h3>

                <p className="text-xs text-gray-500 line-clamp-2">
                    {product.description}
                </p>

                <span className="w-30 px-2 py-1 rounded-full bg-green-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
                    {product.category || "Outros"}
                </span>

                <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="font-bold text-blue-700 text-sm">
                        ${product.price.toFixed(2)}
                    </span>

                    <button
                        onClick={handleAdd}
                        className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition z-10"
                    >
                        Add
                    </button>
                </div>
            </div>
        </Link>
    );
}