import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Minus, Plus, ChevronLeft, ShoppingBag } from "lucide-react";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function CartPage() {
    const { cart, removeFromCart, updateQuantity, cartTotalPrice } = useCart();
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleCheckout = () => {

        const storagedUser = localStorage.getItem('@LocalCommerce:user');
        const guestUser = storagedUser ? JSON.parse(storagedUser) : null;
        const isProfileComplete = user?.isComplete || guestUser?.isComplete;

        if (isAuthenticated && isProfileComplete) {
            navigate("/checkout");
            return;
        }

        if (isAuthenticated && !isProfileComplete) {
            toast.error("Precisamos de seus dados de entrega antes do pagamento.");
            navigate("/complete-profile?redirect=/checkout");
            return;
        }

        if (!isAuthenticated) {
            if (isProfileComplete) {
                navigate("/checkout");
            } else {
                toast.error("Adicione os dados de entrega antes de finalizar a compra.");
                navigate("/complete-profile?redirect=/checkout");
            }
            return;
        }

        // Safety fallback
        navigate("/checkout");
    };

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-zinc-200 flex flex-col">
                <Navbar />
                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <ShoppingBag size={80} className="text-zinc-400 mb-4" />
                    <h2 className="text-2xl font-bold text-zinc-700 mb-2">Seu carrinho está vazio</h2>
                    <p className="text-zinc-500 mb-8">Parece que você ainda não adicionou nenhum produto.</p>
                    <Link to="/" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition">
                        Continuar Comprando
                    </Link>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-200 flex flex-col">
            <Navbar />
            <main className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full">
                <h1 className="text-3xl font-black text-zinc-800 mb-8">Meu Carrinho</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Itens List */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.map((item) => (
                            <div key={item.id} className="bg-zinc-300/50 p-4 md:p-6 rounded-3xl shadow-sm flex flex-col md:flex-row items-center gap-6 border border-zinc-300">
                                <img src={item.imageUrls && item.imageUrls.length > 0
                                    ? item.imageUrls[0]
                                    : "/assets/placeholder.png"} alt={item.name} className="w-24 h-24 rounded-2xl object-cover" />

                                <div className="flex-1 text-center md:text-left">
                                    <h3 className="font-bold text-zinc-700 text-lg">{item.name}</h3>
                                    <p className="text-indigo-600 font-bold">R$ {item.price.toFixed(2)}</p>
                                </div>

                                <div className="flex items-center gap-4 bg-zinc-300/60 p-2 rounded-xl">
                                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 hover:bg-zinc-300/50 rounded-lg transition shadow-sm">
                                        <Minus size={18} />
                                    </button>
                                    <span className="font-bold text-lg w-6 text-center">{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 hover:bg-zinc-300/50 rounded-lg transition shadow-sm">
                                        <Plus size={18} />
                                    </button>
                                </div>

                                <div className="text-right">
                                    <p className="font-black text-zinc-800 text-lg">R$ {(item.price * item.quantity).toFixed(2)}</p>
                                    <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700 p-2 transition">
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order summary*/}
                    <div className="lg:col-span-1">
                        <div className="bg-zinc-300/50 p-8 rounded-3xl shadow-xl border border-zinc-300 sticky top-24">
                            <h2 className="text-xl font-black text-zinc-800 mb-6 pb-4 border-b border-zinc-300">Resumo do Pedido</h2>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-zinc-500 font-medium">
                                    <span>Subtotal</span>
                                    <span>R$ {cartTotalPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-zinc-500 font-medium">
                                    <span>Entrega</span>
                                    <span className="text-indigo-500 font-bold">Grátis</span>
                                </div>
                                <div className="flex justify-between text-2xl font-black text-zinc-800 pt-4 border-t border-zinc-300">
                                    <span>Total</span>
                                    <span>R$ {cartTotalPrice.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <button onClick={() => handleCheckout()} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-100">
                                    Finalizar Compra
                                </button>

                                <Link
                                    to="/orders"
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-indigo-600 bg-indigo-50 px-4 py-4 text-indigo-700 font-black text-base hover:bg-indigo-100 transition shadow-sm"
                                >
                                    Meus Pedidos
                                </Link>
                            </div>

                            <Link to="/" className="flex items-center justify-center gap-2 text-zinc-400 mt-6 hover:text-indigo-600 transition font-bold text-sm">
                                <ChevronLeft size={16} /> Continuar Comprando
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}