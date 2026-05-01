import { useState, useEffect, useCallback } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { Search, Loader2 } from "lucide-react";
import { PaymentInstructions } from "../components/order/PaymentInstructions";
import { OrderCard } from "../components/order/OrderCard";
import type { Order } from "../types/order";
import toast from "react-hot-toast";
import { PackageSearch, History } from "lucide-react";
import { OrderService } from "../services/orderService";
import { formatOrderStatus, formatPaymentMethod } from "../components/order/OrderUtils";
import type { OrderCheckoutResponse } from "../types/orderCheckoutResponse";
import type { PixPayment } from "../types/orderCheckoutResponse";

interface LocationState {
    pixData?: PixPayment;
}

type GuestOrderEntry = string | { id: string; email: string; cpf: string };

export default function OrdersPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const location = useLocation();
    const state = location.state as LocationState;
    const [pixData, setPixData] = useState<PixPayment | null>(state?.pixData || null);

    const { isAuthenticated, loading: authLoading } = useAuth();

    const [searchId, setSearchId] = useState("");
    const [searchEmail, setSearchEmail] = useState("");
    const [searchCpf, setSearchCpf] = useState("");
    const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
    const [history, setHistory] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);

    /**
     * Logic to fetch a single order using the Service
     */
    const fetchSingleOrder = useCallback(async (id: string, email?: string, cpf?: string) => {
        const cleanId = id.trim();
        if (!cleanId || cleanId.length < 8) return;

        setLoading(true);
        try {
            // Only pass email/cpf if they're non-empty
            const validEmail = email && email.trim() ? email : undefined;
            const validCpf = cpf && cpf.trim() ? cpf : undefined;
            const response: OrderCheckoutResponse = await OrderService.getOrderById(cleanId, validEmail, validCpf);
            setCurrentOrder(response.order);
            setPixData(response.pixData);
            setSearchId("");
            setSearchEmail("");
            setSearchCpf("");
        } catch (err) {
            toast.error("Pedido não encontrado ou dados de acesso inválidos.");
        } finally {
            setLoading(false);
        }
    }, []);

    const loadGuestHistory = useCallback(async () => {
        const rawData = localStorage.getItem('@LocalCommerce:guestOrders');
        if (!rawData) return;

        const savedItems: GuestOrderEntry[] = JSON.parse(rawData);
        if (savedItems.length === 0) return;

        setLoading(true);
        const fetchedOrders: Order[] = [];
        const activeEntries: GuestOrderEntry[] = [];

        for (const item of savedItems) {
            try {
                const id = typeof item === 'string' ? item : item.id;
                const email = typeof item === 'string' ? undefined : item.email;
                const cpf = typeof item === 'string' ? undefined : item.cpf;

                if (!id || typeof id !== 'string' || id.includes('[object')) continue;

                const response = await OrderService.getOrderById(id, email, cpf);
                if (response.order.status !== 'DELIVERED' && response.order.status !== 'CANCELLED') {
                    fetchedOrders.push(response.order);
                    // Salvar sempre com dados completos do servidor
                    activeEntries.push({
                        id: response.order.id,
                        email: response.order.clientEmail,
                        cpf: response.order.clientCpf
                    });
                }
            } catch (err) {
                console.error(`Falha ao carregar pedido do histórico local.`);
            }
        }

        localStorage.setItem('@LocalCommerce:guestOrders', JSON.stringify(activeEntries));
        setHistory(fetchedOrders);

        if (!orderId && fetchedOrders.length > 0) {
            setCurrentOrder(fetchedOrders[0]);
        }
        setLoading(false);
    }, [orderId]);

    /**
     * Logic to load user history using the Service
     */
    useEffect(() => {
        if (authLoading) {
            return;
        }

        const token = localStorage.getItem('@LocalCommerce:token');

        if (isAuthenticated && token) {
            OrderService.getMyOrders()
                .then(orders => {
                    const validOrders = orders.filter(o => o && typeof o.id === 'string');
                    setHistory(validOrders);

                    if (!orderId && validOrders.length > 0) {
                        setCurrentOrder(validOrders[0]);
                    }
                })
                .catch(() => toast.error("Erro ao carregar histórico."));
        } else {
            loadGuestHistory();
        }
    }, [authLoading, isAuthenticated, loadGuestHistory, orderId]);

    /**
     * Initial trigger if ID comes from URL (redirect)
     */
    useEffect(() => {
        if (orderId) {
            fetchSingleOrder(orderId);
        }
    }, [orderId, fetchSingleOrder]);


    //Pix payment Pooling:
    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;

        if (currentOrder && currentOrder.status === 'PENDING' && currentOrder.paymentMethod === 'PIX') {
            interval = setInterval(async () => {
                try {
                    const updatedOrder = await OrderService.getOrderById(currentOrder.id);
                    if (updatedOrder.order.status !== 'PENDING') {
                        setCurrentOrder(updatedOrder.order);
                        toast.success("Pagamento confirmado!");
                        clearInterval(interval);
                    }
                } catch (e) {
                    console.error("Erro ao sincronizar status do pagamento");
                }
            }, 5000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [currentOrder]);

    return (
        <div className="flex flex-col min-h-screen bg-zinc-200 font-sans antialiased">
            <Navbar />

            <section className="py-4">
                <div className="container mx-auto px-4 max-w-2xl">
                    <div className="space-y-3">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
                            <input
                                value={searchId}
                                onChange={(e) => setSearchId(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && fetchSingleOrder(searchId, searchEmail, searchCpf)}
                                placeholder="Rastrear por ID..."
                                className="w-full pl-9 pr-20 py-2.5 rounded-xl outline-none text-xs font-bold bg-zinc-300/60 border border-zinc-400 focus:bg-zinc-100 transition-all"
                            />
                            <button
                                onClick={() => fetchSingleOrder(searchId, searchEmail, searchCpf)}
                                className="absolute right-1 top-1 bottom-1 bg-zinc-700 text-white px-3 rounded-lg font-black text-[9px] uppercase tracking-tighter hover:bg-indigo-600 transition"
                            >
                                BUSCAR
                            </button>
                        </div>
                        
                        {!isAuthenticated && (
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <input
                                    type="email"
                                    value={searchEmail}
                                    onChange={(e) => setSearchEmail(e.target.value)}
                                    placeholder="Email (para guest)"
                                    className="col-span-2 px-3 py-2 rounded-lg outline-none font-bold bg-zinc-300/60 border border-zinc-400 focus:bg-zinc-100 transition-all"
                                />
                                <input
                                    type="text"
                                    value={searchCpf}
                                    onChange={(e) => setSearchCpf(e.target.value)}
                                    placeholder="CPF (para guest)"
                                    className="col-span-2 px-3 py-2 rounded-lg outline-none font-bold bg-zinc-300/60 border border-zinc-400 focus:bg-zinc-100 transition-all"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <main className="flex-grow container mx-auto px-4 py-6 max-w-[1600px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    <div className="lg:col-span-8">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-40 bg-zinc-300/50 rounded-[40px] border border-zinc-300 shadow-sm">
                                <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
                                <p className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Sincronizando...</p>
                            </div>
                        ) : currentOrder ? (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h2 className="text-4xl font-black text-zinc-800 mb-8 flex items-center gap-4 tracking-tighter uppercase">
                                    <PackageSearch size={36} className="text-indigo-600" />
                                    Rastreamento
                                </h2>

                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                    <PaymentInstructions
                                        total={currentOrder.total}
                                        method={currentOrder.paymentMethod}
                                        status={currentOrder.status}
                                        pixData={pixData}
                                    />
                                    <OrderCard order={currentOrder} />
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-40 bg-zinc-300/50 rounded-[40px] border-2 border-dashed border-zinc-300 shadow-inner">
                                <PackageSearch size={80} className="text-zinc-400 mx-auto mb-6" />
                                <h3 className="text-2xl font-black text-zinc-400 uppercase tracking-tighter">Selecione um pedido ao lado</h3>
                            </div>
                        )}
                    </div>

                    <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-8 h-full">
                        <div className="flex items-center justify-between px-2">
                            <h2 className="text-2xl font-black text-zinc-800 flex items-center gap-3 tracking-tighter uppercase">
                                <History size={24} className="text-indigo-600" />
                                {isAuthenticated ? "Histórico" : "Recentes"}
                            </h2>
                            <span className="bg-indigo-600 text-white px-2.5 py-0.5 rounded-full text-[10px] font-black">
                                {history.length}
                            </span>
                        </div>

                        {!isAuthenticated && history.length > 0 && (
                            <div className="bg-zinc-300/60 border border-zinc-300 p-3 rounded-xl mx-2">
                                <p className="text-[9px] text-zinc-700 font-black uppercase leading-tight text-center">
                                    Salvo localmente. Entre para sincronizar.
                                </p>
                            </div>
                        )}

                        <div className="space-y-3 overflow-y-auto max-h-[60vh] px-2 custom-scrollbar">
                            {history.length > 0 ? (
                                history.map((order) => (
                                    <button
                                        key={order.id}
                                        onClick={() => fetchSingleOrder(order.id)}
                                        className={`w-full text-left p-5 rounded-[24px] border-2 transition-all duration-300 group ${currentOrder?.id === order.id
                                            ? "border-indigo-600 bg-indigo-50 shadow-lg scale-[1.01]"
                                            : "border-transparent bg-zinc-300/50 hover:border-zinc-300 shadow-sm"
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-2.5">
                                            <span className={`font-mono font-black text-xs ${currentOrder?.id === order.id ? 'text-indigo-600' : 'text-zinc-400'}`}>
                                                #{order.id.split("-")[0].toUpperCase()}
                                            </span>
                                            <span className="font-black text-zinc-800 text-lg tracking-tighter">
                                                R$ {order.total.toFixed(2)}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-3">
                                            <span className="bg-zinc-300/50 group-hover:bg-zinc-300/50 text-zinc-500 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider">
                                                {order.items.reduce((acc: number, item) => acc + item.quantity, 0)} Itens
                                            </span>
                                            <span className="bg-zinc-300/50 group-hover:bg-zinc-300/50 text-zinc-500 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider">
                                                {formatPaymentMethod(order.paymentMethod)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between items-center pt-3 border-t border-zinc-300 group-hover:border-zinc-300">
                                            <div className="flex items-center gap-1.5">
                                                <div className={`w-2 h-2 rounded-full ${order.status === 'DELIVERED' ? 'bg-indigo-500' : 'bg-zinc-400'} animate-pulse`} />
                                                <span className="text-[11px] font-black text-zinc-700 uppercase tracking-tight">
                                                    {formatOrderStatus(order.status)}
                                                </span>
                                            </div>
                                            <span className="text-[10px] font-bold text-zinc-400">
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="bg-zinc-300/50 rounded-[24px] p-10 text-center border-2 border-dashed border-zinc-300 opacity-50">
                                    <p className="text-zinc-400 font-black uppercase tracking-widest text-[10px]">Vazio</p>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </main>

            <Footer />
        </div>
    );
}