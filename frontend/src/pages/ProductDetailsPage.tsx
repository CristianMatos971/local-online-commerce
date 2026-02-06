import { use, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useProductDetails } from "../hooks/useProductDetails";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { ChevronLeft, ChevronRight, Minus, Plus, ShoppingCart, CreditCard } from "lucide-react";
import toast, { Toaster } from "react-hot-toast"; // Importar Toaster
import { useCart } from "../context/CartContext";

export function ProductDetailsPage() {
    const { product, isLoading, error } = useProductDetails();
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const nextImage = () => {
        if (product?.imageUrls) setSelectedImage((prev) => (prev + 1) % product.imageUrls.length);
    };

    const prevImage = () => {
        if (product?.imageUrls) setSelectedImage((prev) => (prev - 1 + product.imageUrls.length) % product.imageUrls.length);
    };

    const increment = () => {
        if (product && quantity < product.stock) setQuantity(prev => prev + 1);
        else toast.error("Limite de estoque atingido");
    };

    const decrement = () => {
        if (quantity > 1) setQuantity(prev => prev - 1);
    };

    const handleAddToCart = () => {
        if (product) {

            addToCart(product, quantity);

            toast.success(`${quantity}x ${product.name} adicionado ao carrinho!`, {
                position: "bottom-right"
            });
        }
    };

    const handleCheckout = () => {
        handleAddToCart();
        setTimeout(() => navigate("/cart"), 1000);
    };

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <p className="text-xl text-gray-600 mb-4">{error}</p>
                <Link to="/" className="text-blue-600 hover:underline font-medium">Voltar para a Home</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-200 flex flex-col">
            <Toaster /> {/* Added so that toast notifications work */}
            <Navbar />

            <main className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full">
                <Link to="/" className="text-sm text-slate-600 hover:text-blue-600 mb-8 inline-flex items-center gap-2 transition-colors font-medium">
                    <ChevronLeft size={16} /> Voltar para produtos
                </Link>

                {isLoading || !product ? (
                    <div className="bg-white rounded-3xl p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse">
                        <div className="aspect-square bg-slate-200 rounded-2xl" />
                        <div className="space-y-6">
                            <div className="h-10 bg-slate-200 w-3/4 rounded-lg" />
                            <div className="h-6 bg-slate-200 w-1/4 rounded-lg" />
                            <div className="h-24 bg-slate-200 w-full rounded-lg" />
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl p-6 md:p-10 shadow-xl border border-slate-400 grid grid-cols-1 md:grid-cols-2 gap-12">

                        {/* Images column */}
                        <div className="flex flex-col gap-6">
                            <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 group border border-slate-400">
                                <img
                                    src={product.imageUrls && product.imageUrls.length > 0
                                        ? product.imageUrls[selectedImage]
                                        : '/assets/placeholder.png'}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />

                                {product.imageUrls && product.imageUrls.length > 1 && (
                                    <>
                                        <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/70 backdrop-blur-md hover:bg-white transition-all shadow-sm">
                                            <ChevronLeft size={24} className="text-slate-800" />
                                        </button>
                                        <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/70 backdrop-blur-md hover:bg-white transition-all shadow-sm">
                                            <ChevronRight size={24} className="text-slate-800" />
                                        </button>
                                    </>
                                )}
                            </div>

                            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                                {product.imageUrls?.map((url, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImage(index)}
                                        className={`w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${selectedImage === index ? "border-blue-600 scale-105 shadow-md" : "border-transparent opacity-60 hover:opacity-100"
                                            }`}
                                    >
                                        <img src={url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Text and actions column */}
                        <div className="flex flex-col gap-8">
                            {/* Title and category */}
                            <div className="space-y-3">
                                <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
                                    {product.category || "Geral"}
                                </span>
                                <h1 className="text-4xl font-extrabold text-slate-900 leading-tight">{product.name}</h1>
                            </div>

                            {/* Price */}
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-400">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-4xl font-black text-blue-700">R$ {product.price.toFixed(2)}</span>
                                    <span className="text-slate-500 text-sm font-medium">no PIX</span>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-4 pt-4 border-t border-slate-400">
                                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Descrição do Produto</h3>
                                <p className="text-slate-700 leading-relaxed text-lg">{product.description}</p>
                            </div>

                            {/* Buying actions */}
                            <div className="pt-8 border-t border-slate-400 space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    {/* Quantity selection */}
                                    <div className="flex items-center gap-4 bg-slate-100 p-2 rounded-xl">
                                        <button onClick={decrement} className="p-2 hover:bg-white rounded-lg transition shadow-sm">
                                            <Minus size={18} />
                                        </button>
                                        <span className="font-bold text-xl min-w-[20px] text-center">{quantity}</span>
                                        <button onClick={increment} className="p-2 hover:bg-white rounded-lg transition shadow-sm">
                                            <Plus size={18} />
                                        </button>
                                    </div>

                                    {/* Stock */}
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? "bg-green-500" : "bg-red-500"}`} />
                                        <p className={`text-sm font-bold ${product.stock > 0 ? "text-green-700" : "text-red-700"}`}>
                                            {product.stock > 0 ? `${product.stock} disponíveis` : "Esgotado"}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <button
                                        onClick={handleAddToCart}
                                        disabled={product.stock === 0}
                                        className="flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition active:scale-95 disabled:opacity-50"
                                    >
                                        <ShoppingCart size={20} /> Adicionar ao Carrinho
                                    </button>

                                    <button
                                        onClick={handleCheckout}
                                        disabled={product.stock === 0}
                                        className="flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition active:scale-95 disabled:opacity-50"
                                    >
                                        <CreditCard size={20} /> Comprar agora
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}