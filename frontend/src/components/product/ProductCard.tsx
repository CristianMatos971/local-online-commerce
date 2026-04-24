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
            className="group relative bg-white rounded-[2rem] p-4 flex flex-col h-full hover:shadow-2xl hover:shadow-slate-200 transition-all duration-500 border border-slate-100/50"
        >
            <div className="relative w-full aspect-[4/5] rounded-[1.5rem] overflow-hidden bg-slate-50 flex items-center justify-center">
                <img
                    src={displayImage}
                    alt={product.name}
                    className="
                        w-full h-full 
                        object-contain 
                        p-4 
                        group-hover:scale-110 
                        transition-transform 
                        duration-700
                    "
                />

                {showCategory && (
                    <div className="absolute top-3 left-3">
                        <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ring-1 ring-inset backdrop-blur-md shadow-sm ${getCategoryBadgeStyle(category)}`}
                        >
                            {category}
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-2 mt-5 flex-1 px-1">
                <h3 className="font-bold text-slate-900 text-base leading-tight group-hover:text-blue-600 transition-colors line-clamp-1">
                    {product.name}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium opacity-80">
                    {product.description}
                </p>

                <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-black text-slate-400 tracking-tighter">Preço</span>
                        <span className="font-black text-slate-900 text-lg tracking-tight">
                            R$ {product.price.toFixed(2)}
                        </span>
                    </div>

                    <button
                        onClick={handleAdd}
                        className="flex items-center justify-center w-10 h-10 rounded-2xl bg-slate-900 text-white hover:bg-blue-600 hover:scale-110 transition-all active:scale-95 shadow-lg shadow-slate-200"
                    >
                        <Plus size={20} strokeWidth={3} />
                    </button>
                </div>
            </div>
        </Link>
    );
}