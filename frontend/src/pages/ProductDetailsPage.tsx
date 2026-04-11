import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useProductDetails } from "../hooks/useProductDetails";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { ChevronLeft, ChevronRight, Minus, Plus, ShoppingCart, CreditCard, ShieldCheck, Truck } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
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
            toast.success(`${quantity}x ${product.name} no carrinho!`, {
                position: "bottom-right",
                style: { borderRadius: '12px', background: '#0f172a', color: '#fff' }
            });
        }
    };

    const handleCheckout = () => {
        handleAddToCart();
        setTimeout(() => navigate("/cart"), 800);
    };

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-200 p-4 text-center">
                <div className="bg-zinc-300/50 p-8 rounded-3xl shadow-xl max-w-md">
                    <p className="text-xl text-zinc-500 mb-6 font-medium">{error}</p>
                    <Link to="/" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-full font-bold hover:bg-indigo-700 transition-all">
                        <ChevronLeft size={20} /> Voltar para a Loja
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-200 flex flex-col font-sans">
            <Toaster />
            <Navbar />

            <main className="flex-1 max-w-7xl mx-auto px-4 py-8 md:py-12 w-full">
                {/* Breadcrumb minimalista */}
                <Link to="/" className="group text-sm text-zinc-500 hover:text-indigo-600 mb-10 inline-flex items-center gap-2 transition-all font-bold uppercase tracking-widest">
                    <div className="bg-zinc-300/50 p-2 rounded-full shadow-sm group-hover:bg-indigo-50 transition-colors">
                        <ChevronLeft size={16} />
                    </div>
                    Voltar
                </Link>

                {isLoading || !product ? (
                    <div className="bg-zinc-300/50 rounded-[2.5rem] p-8 shadow-2xl shadow-zinc-300/30 grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse">
                        <div className="aspect-square bg-zinc-300/50 rounded-[2rem]" />
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <div className="h-4 bg-zinc-300/50 w-24 rounded-full" />
                                <div className="h-12 bg-zinc-300/50 w-3/4 rounded-2xl" />
                            </div>
                            <div className="h-32 bg-zinc-300/50 w-full rounded-3xl" />
                            <div className="h-16 bg-zinc-300/50 w-full rounded-2xl" />
                        </div>
                    </div>
                ) : (
                    <div className="bg-zinc-300/50 rounded-[2.5rem] p-4 md:p-10 shadow-2xl shadow-zinc-300/30 border border-zinc-300 grid grid-cols-1 lg:grid-cols-2 gap-16">

                        {/* Coluna da Galeria */}
                        <div className="flex flex-col gap-6">
                            <div className="relative aspect-square rounded-[2rem] overflow-hidden bg-zinc-300/60 flex items-center justify-center group">
                                <img
                                    src={product.imageUrls && product.imageUrls.length > 0
                                        ? product.imageUrls[selectedImage]
                                        : '/assets/placeholder.png'}
                                    alt={product.name}
                                    className="w-full h-full object-contain p-8 group-hover:scale-105 transition-transform duration-700"
                                />

                                {product.imageUrls && product.imageUrls.length > 1 && (
                                    <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={prevImage} className="p-3 rounded-2xl bg-zinc-300/50 backdrop-blur-md hover:bg-zinc-300/60 transition-all shadow-xl">
                                            <ChevronLeft size={24} className="text-zinc-800" />
                                        </button>
                                        <button onClick={nextImage} className="p-3 rounded-2xl bg-zinc-300/50 backdrop-blur-md hover:bg-zinc-300/60 transition-all shadow-xl">
                                            <ChevronRight size={24} className="text-zinc-800" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Thumbnails */}
                            <div className="flex gap-4 overflow-x-auto py-2 px-1 scrollbar-hide">
                                {product.imageUrls?.map((url: string, index: number) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImage(index)}
                                        className={`w-24 h-24 rounded-2xl overflow-hidden border-4 flex-shrink-0 transition-all ${selectedImage === index
                                            ? "border-indigo-600 shadow-lg scale-105"
                                            : "border-transparent opacity-50 hover:opacity-100"
                                            }`}
                                    >
                                        <img src={url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Coluna de Informações */}
                        <div className="flex flex-col">
                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <span className="px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-[0.15em] border border-indigo-100">
                                        {product.category || "Premium Collection"}
                                    </span>
                                    <div className="flex items-center gap-1.5 text-indigo-500 bg-zinc-300/60 px-3 py-1.5 rounded-full border border-zinc-300">
                                        <ShieldCheck size={14} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Original</span>
                                    </div>
                                </div>

                                <h1 className="text-4xl md:text-5xl font-black text-zinc-800 leading-[1.1] tracking-tight">
                                    {product.name}
                                </h1>

                                <div className="flex items-baseline gap-3 pt-2">
                                    <span className="text-5xl font-black text-indigo-600 tracking-tighter">
                                        R$ {product.price.toFixed(2)}
                                    </span>
                                    <span className="text-zinc-400 font-bold text-lg">no PIX</span>
                                </div>
                            </div>

                            <div className="mt-10 space-y-6 pt-10 border-t border-zinc-300">
                                <div className="flex items-center gap-2 text-zinc-800">
                                    <Truck size={18} className="text-indigo-600" />
                                    <span className="text-sm font-bold uppercase tracking-widest">Descrição detalhada</span>
                                </div>
                                <p className="text-zinc-500 leading-relaxed text-lg font-medium">
                                    {product.description}
                                </p>
                            </div>

                            {/* Ações de Compra */}
                            <div className="mt-auto pt-10 space-y-8">
                                <div className="flex flex-wrap items-center justify-between gap-6">
                                    {/* Seletor de Quantidade */}
                                    <div className="flex items-center gap-6 bg-zinc-300/60 p-2 rounded-[1.25rem] border border-zinc-300 shadow-inner">
                                        <button onClick={decrement} className="w-10 h-10 flex items-center justify-center bg-zinc-300/50 rounded-xl shadow-sm hover:text-indigo-600 transition-all active:scale-90">
                                            <Minus size={18} strokeWidth={3} />
                                        </button>
                                        <span className="font-black text-2xl min-w-[30px] text-center text-zinc-800">{quantity}</span>
                                        <button onClick={increment} className="w-10 h-10 flex items-center justify-center bg-zinc-300/50 rounded-xl shadow-sm hover:text-indigo-600 transition-all active:scale-90">
                                            <Plus size={18} strokeWidth={3} />
                                        </button>
                                    </div>

                                    {/* Status de Estoque */}
                                    <div className="flex flex-col items-end">
                                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Disponibilidade</span>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full animate-pulse ${product.stock > 0 ? "bg-indigo-500" : "bg-red-500"}`} />
                                            <p className={`text-sm font-black ${product.stock > 0 ? "text-zinc-800" : "text-red-600"}`}>
                                                {product.stock > 0 ? `${product.stock} em estoque` : "Esgotado"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <button
                                        onClick={handleAddToCart}
                                        disabled={product.stock === 0}
                                        className="flex items-center justify-center gap-3 bg-zinc-700 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-zinc-600 transition-all active:scale-95 disabled:opacity-30 shadow-xl shadow-zinc-300/30"
                                    >
                                        <ShoppingCart size={20} /> Adicionar
                                    </button>

                                    <button
                                        onClick={handleCheckout}
                                        disabled={product.stock === 0}
                                        className="flex items-center justify-center gap-3 bg-indigo-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-30 shadow-xl shadow-indigo-500/20"
                                    >
                                        <CreditCard size={20} /> Comprar Agora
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