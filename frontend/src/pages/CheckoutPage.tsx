import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { OrderService } from "../services/orderService"; // Importando o Service do frontend
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { User, Package, Edit3, CreditCard, Banknote, QrCode, ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import type { PaymentMethod } from "../types/order";
import type { OrderCreatePayload } from "../types/orderRequest";
import type { AuthUser } from "../types/auth";

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const { cart, cartTotalPrice, clearCart, updateQuantity, removeFromCart } = useCart();
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PIX");
    const [isProcessing, setIsProcessing] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [minOrderValue, setMinOrderValue] = useState<number | null>(null);
    const [isLoadingOrderConfig, setIsLoadingOrderConfig] = useState(true);

    // Get delivery data from either AuthContext or LocalStorage (Guest)
    const deliveryData = user || (JSON.parse(localStorage.getItem('@LocalCommerce:user') || '{}') as Partial<AuthUser>);

    // Security check for delivery information
    useEffect(() => {

        if (isFinished) return;

        if (!deliveryData?.isComplete) {
            toast.error("Por favor, preencha seus dados de entrega primeiro.");
            navigate("/complete-profile?redirect=/checkout");
        }

        if (cart.length === 0) {
            toast.error("Seu carrinho está vazio.");
            navigate("/");
        }
    }, [deliveryData, cart.length, navigate]);

    useEffect(() => {
        let isMounted = true;

        const loadOrderConfig = async () => {
            try {
                const config = await OrderService.getOrderConfig();
                if (isMounted) {
                    setMinOrderValue(config.minOrderValue);
                }
            } catch {
                if (isMounted) {
                    setMinOrderValue(0);
                    toast.error("Não foi possível carregar a configuração de pedido.");
                }
            } finally {
                if (isMounted) {
                    setIsLoadingOrderConfig(false);
                }
            }
        };

        loadOrderConfig();

        return () => {
            isMounted = false;
        };
    }, []);

    const effectiveMinOrderValue = minOrderValue ?? 0;
    const isBelowMinOrderValue = cartTotalPrice < effectiveMinOrderValue;

    const handlePlaceOrder = async () => {
        if (isLoadingOrderConfig) {
            toast.error("Aguarde: carregando configuração de pedido.");
            return;
        }

        if (isBelowMinOrderValue) {
            toast.error(`O valor mínimo para pedidos é R$ ${effectiveMinOrderValue.toFixed(2)}. Adicione mais itens!`, {
                icon: '🛒',
                duration: 4000
            });
            return;
        }

        setIsProcessing(true);
        try {
            // Mapping frontend data to the Backend DTO format
            const orderPayload: OrderCreatePayload = {
                clientName: deliveryData.fullName || "",
                clientEmail: deliveryData.email || "",
                clientPhone: deliveryData.phone || "",
                clientCpf: deliveryData.cpf || "",
                address: deliveryData.address || "",
                number: deliveryData.number || "",
                neighborhood: deliveryData.neighborhood,
                city: deliveryData.city || "",
                state: deliveryData.state || "",
                cep: deliveryData.cep || "",
                complement: deliveryData.complement,
                paymentMethod: paymentMethod,
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            };

            // Call the OrderService to send to backend
            const response = await OrderService.createOrder(orderPayload);
            const { order, pixData } = response;

            setIsFinished(true);
            toast.success("Pedido criado com sucesso!");

            // simulating authentication for guests: we store the order ID in localStorage to show in their history later
            if (!isAuthenticated) {
                const guestOrders = JSON.parse(localStorage.getItem('@LocalCommerce:guestOrders') || '[]');
                guestOrders.push({
                    id: order.id,
                    email: order.clientEmail,
                    cpf: order.clientCpf
                });
                localStorage.setItem('@LocalCommerce:guestOrders', JSON.stringify(guestOrders));
            }

            // Critical: Clear cart before leaving to avoid double purchase
            clearCart();

            // Redirect to the Tracking/Success page with the new Order ID
            navigate(`/orders/${order.id}`, { state: { pixData } });
        } catch (error: unknown) {
            console.error("Erro ao processar pedido:", error);
            const message = error instanceof Error ? error.message : "Falha ao processar o pedido. Verifique o estoque.";
            toast.error(message);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-zinc-200 font-sans antialiased">
            <Navbar />

            <main className="flex-grow container mx-auto px-4 py-8 max-w-[1600px]">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-zinc-800">Finalizar Pedido</h1>
                    <p className="text-zinc-500 text-lg">
                        Revise suas informações e escolha a forma de pagamento.
                    </p>
                </header>

                <div className="grid grid-cols-1 xl:grid-cols-6 gap-8 items-start">

                    {/* Section 1: Delivery Data */}
                    <div className="xl:col-span-2 bg-zinc-300/50 rounded-2xl p-8 shadow-sm border border-zinc-300">
                        <div className="flex justify-between items-center mb-8 flex-nowrap gap-4">
                            <h2 className="text-2xl font-bold flex items-center gap-3 whitespace-nowrap">
                                <User size={28} className="text-indigo-800"></User>Dados da Entrega
                            </h2>
                            <button
                                onClick={() => navigate("/complete-profile?redirect=/checkout")}
                                className="flex items-center gap-2 px-4 py-2 hover:bg-zinc-300/50 rounded-xl transition text-indigo-600 font-bold border border-zinc-300 whitespace-nowrap"
                            >
                                <Edit3 size={20} /> Editar
                            </button>
                        </div>

                        <div className="space-y-8 text-base">
                            <div>
                                <p className="text-zinc-400 font-bold uppercase text-xs tracking-widest mb-1">
                                    Destinatário
                                </p>
                                <p className="text-xl font-bold text-zinc-800">{deliveryData.fullName}</p>
                                <p className="text-zinc-500 font-medium">{deliveryData.phone}</p>
                                <p className="text-zinc-500 italic">{deliveryData.email}</p>
                                <p className="text-zinc-500 italic">cpf: {deliveryData.cpf}</p>
                            </div>

                            <div className="pt-6 border-t border-zinc-300 space-y-2">
                                <p className="text-zinc-400 font-bold uppercase text-xs tracking-widest mb-1">
                                    Endereço
                                </p>
                                <p className="text-xl font-bold text-zinc-800 leading-tight">
                                    {deliveryData.address}, {deliveryData.number}
                                </p>
                                <p className="text-zinc-500 text-lg">
                                    {deliveryData.neighborhood}
                                    {deliveryData.complement && ` - ${deliveryData.complement}`}
                                </p>
                                <p className="text-zinc-800 font-bold text-lg">
                                    {deliveryData.city} / {deliveryData.state}
                                </p>
                                <p className="inline-block bg-zinc-300/50 text-zinc-700 px-3 py-1 rounded-md font-mono font-bold mt-2">
                                    CEP: {deliveryData.cep}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Product List */}
                    <div className="xl:col-span-2 bg-zinc-300/50 rounded-2xl p-6 shadow-sm border border-zinc-300">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-zinc-700">
                            <Package size={22} className="text-indigo-600" /> Produtos ({cart.length})
                        </h2>

                        <div className="divide-y divide-zinc-300 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {cart.map((item) => (
                                <div key={item.id} className="flex items-center gap-4 py-4">
                                    <div className="w-16 h-16 bg-zinc-300/60 rounded-xl overflow-hidden border border-zinc-300 flex-shrink-0">
                                        <img
                                            src={item.imageUrls[0]}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <div className="flex-grow">
                                        <h3 className="font-bold text-zinc-800 text-sm leading-tight">
                                            {item.name}
                                        </h3>
                                        <p className="text-[11px] text-zinc-400 mb-2">
                                            R$ {item.price.toFixed(2)}/un
                                        </p>

                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center border border-zinc-300 rounded-lg bg-zinc-300/60">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}
                                                    className="p-1 transition hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                                                >
                                                    <Minus size={12} />
                                                </button>

                                                <span className="w-6 text-center text-xs font-bold">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    disabled={item.quantity >= item.stock}
                                                    className="p-1 transition hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed"
                                                >
                                                    <Plus size={12} />
                                                </button>
                                            </div>

                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="text-zinc-400 hover:text-red-500 transition"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="font-bold text-zinc-800 text-sm">
                                            R$ {(item.price * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Section 3: Payment & Final Summary */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="bg-zinc-300/50 rounded-2xl p-6 shadow-sm border border-zinc-300">
                            <h2 className="text-xl font-bold mb-4">
                                <CreditCard size={20} className="text-indigo-600" /> Pagamento
                            </h2>
                            <div className="space-y-2">
                                <label className={`cursor-pointer border-2 p-3 rounded-xl flex items-center gap-3 transition ${paymentMethod === "PIX" ? "border-indigo-600 bg-indigo-50" : "border-zinc-300 hover:border-zinc-400"}`}>
                                    <input type="radio" name="payment" className="hidden" onChange={() => setPaymentMethod("PIX")} checked={paymentMethod === "PIX"} />
                                    <QrCode size={20} className={paymentMethod === "PIX" ? "text-indigo-600" : "text-zinc-400"} />
                                    <span className="font-bold text-sm text-zinc-700">PIX</span>
                                </label>
                                <label className={`cursor-pointer border-2 p-3 rounded-xl flex items-center gap-3 transition ${paymentMethod === "CARD_ON_DELIVERY" ? "border-indigo-600 bg-indigo-50" : "border-zinc-300 hover:border-zinc-400"}`}>
                                    <input type="radio" name="payment" className="hidden" onChange={() => setPaymentMethod("CARD_ON_DELIVERY")} />
                                    <CreditCard size={20} className={paymentMethod === "CARD_ON_DELIVERY" ? "text-indigo-600" : "text-zinc-400"} />
                                    <span className="font-bold text-sm text-zinc-700 leading-tight">Cartão na Entrega</span>
                                </label>
                                <label className={`cursor-pointer border-2 p-3 rounded-xl flex items-center gap-3 transition ${paymentMethod === "CASH" ? "border-indigo-600 bg-indigo-50" : "border-zinc-300 hover:border-zinc-400"}`}>
                                    <input type="radio" name="payment" className="hidden" onChange={() => setPaymentMethod("CASH")} />
                                    <Banknote size={20} className={paymentMethod === "CASH" ? "text-indigo-600" : "text-zinc-400"} />
                                    <span className="font-bold text-sm text-zinc-700">Dinheiro na entrega</span>
                                </label>
                            </div>
                        </div>

                        <div className="bg-zinc-300/50 rounded-2xl p-6 shadow-xl border border-indigo-100 sticky top-24">
                            <h2 className="text-lg font-bold text-zinc-800 mb-4">Resumo</h2>
                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-sm text-zinc-500">
                                    <span>Subtotal</span>
                                    <span>R$ {cartTotalPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-zinc-500">
                                    <span>Frete</span>
                                    <span className="text-indigo-500 font-bold">Grátis</span>
                                </div>
                                <div className="h-px bg-zinc-300/50 w-full my-2"></div>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-zinc-800">Total</span>
                                    <span className="text-2xl font-black text-indigo-600">R$ {cartTotalPrice.toFixed(2)}</span>
                                </div>
                            </div>

                            {isBelowMinOrderValue && (
                                <div className="mb-4 p-3 bg-zinc-300/60 border border-zinc-400 rounded-xl flex items-center gap-2">
                                    <Package size={18} className="text-indigo-500 shrink-0" />
                                    <p className="text-xs text-zinc-700 font-medium">
                                        Faltam <span className="font-bold text-indigo-500">R$ {(effectiveMinOrderValue - cartTotalPrice).toFixed(2)}</span> para atingir o valor mínimo de R$ {effectiveMinOrderValue.toFixed(2)}.
                                    </p>
                                </div>
                            )}

                            <button
                                onClick={handlePlaceOrder}
                                disabled={isProcessing || isLoadingOrderConfig || cart.length === 0 || isBelowMinOrderValue}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale-[0.5] disabled:cursor-not-allowed"
                            >
                                {isProcessing ? (
                                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>Finalizar e Pagar <ArrowRight size={20} /></>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 10px;
                }
            `}</style>
        </div>
    );
}