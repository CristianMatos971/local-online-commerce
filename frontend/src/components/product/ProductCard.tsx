import { Link } from "react-router-dom";
import type { Product } from "../../types/product";
import toast from 'react-hot-toast';
import { useCart } from "../../context/CartContext";
import { Plus } from "lucide-react";

type Props = {
    product: Product
}

const CATEGORY_BADGE_STYLES = [
    "bg-sky-100 text-sky-900 ring-sky-200/70",
    "bg-emerald-100 text-emerald-900 ring-emerald-200/70",
    "bg-amber-100 text-amber-900 ring-amber-200/70",
    "bg-rose-100 text-rose-900 ring-rose-200/70",
    "bg-violet-100 text-violet-900 ring-violet-200/70",
    "bg-teal-100 text-teal-900 ring-teal-200/70",
];

function getCategoryBadgeStyle(category: string) {
    const hash = category
        .toLowerCase()
        .split("")
        .reduce((accumulator, character) => accumulator + character.charCodeAt(0), 0);

    return CATEGORY_BADGE_STYLES[hash % CATEGORY_BADGE_STYLES.length];
}

export function ProductCard({ product }: Props) {
    const { addToCart } = useCart();
    const PLACEHOLDER = '/assets/placeholder.png';
    const category = product.category?.trim();
    const showCategory = Boolean(category) && category.toLowerCase() !== "geral";

    const displayImage = product.imageUrls && product.imageUrls.length > 0
        ? product.imageUrls[0]
        : PLACEHOLDER;

    const handleAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        addToCart(product, 1);

        toast.success(`${product.name} no carrinho!`, {
            position: "bottom-right",
            style: {
                borderRadius: '12px',
                background: '#0f172a',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 'bold'
            }
        });
    };

    return (
        <Link
            to={`/product/${product.id}`}
            className="group relative bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow duration-300"
        >
            <div className="relative w-full aspect-square overflow-hidden bg-gray-100">
                <img
                    src={displayImage}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />

                {showCategory && (
                    <div className="absolute top-2 left-2">
                        <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-wide ring-1 ring-inset ${getCategoryBadgeStyle(category)}`}
                        >
                            {category}
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-2 p-3 flex-1">
                <h3 className="font-bold text-gray-800 text-sm leading-snug line-clamp-2">
                    {product.name}
                </h3>

                <div className="mt-auto space-y-2">
                    <span className="font-bold text-orange-600 text-lg">
                        R$ {product.price.toFixed(2)}
                    </span>
                    <p className="text-xs text-gray-500">
                        {product.stock} vendidos
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center w-full gap-2 rounded-lg bg-gray-900 text-white hover:bg-orange-600 transition-colors duration-300 py-2 font-semibold text-sm"
                >
                    <Plus size={16} strokeWidth={2.5} />
                    Adicionar
                </button>
            </div>
        </Link>
    );
}