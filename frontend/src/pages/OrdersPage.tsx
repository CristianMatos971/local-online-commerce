import { useState, useEffect, useCallback } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { Search, Loader2 } from "lucide-react";
import { PaymentInstructions } from "../components/order/PaymentInstructions";
import { OrderCard } from "../components/order/OrderCard";
import type { Order } from "../types/Order";
import toast from "react-hot-toast";
import { PackageSearch, History } from "lucide-react";
import { OrderService } from "../services/orderService";
import { formatOrderStatus, formatPaymentMethod } from "../components/order/OrderUtils";
import type { OrderCheckoutResponse } from "../types/OrderCheckoutResponse";
import type { PixPayment } from "../types/OrderCheckoutResponse";

interface LocationState {
    pixData?: PixPayment;
}
export default function OrdersPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const location = useLocation();
    const state = location.state as LocationState;
    const [pixData, setPixData] = useState<PixPayment | null>(state?.pixData || null);

    const { isAuthenticated } = useAuth();

    const [searchId, setSearchId] = useState("");
    const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
    const [history, setHistory] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);

    /**
     * Logic to fetch a single order using the Service
     */
    const fetchSingleOrder = useCallback(async (id: string) => {
        const cleanId = id.trim();
        if (!cleanId || cleanId.length < 8) return;

        setLoading(true);
        try {
            const response = await OrderService.getOrderById(cleanId) as unknown as OrderCheckoutResponse;
            setCurrentOrder(response.order);
            setPixData(response.pixData);
            setSearchId("");
        } catch (err) {
            toast.error("Pedido não encontrado.");
        } finally {
            setLoading(false);
        }
    }, []);

    const loadGuestHistory = useCallback(async () => {
        const rawData = localStorage.getItem('@LocalCommerce:guestOrders');
        if (!rawData) return;

        const savedItems: any[] = JSON.parse(rawData);
        if (savedItems.length === 0) return;

        setLoading(true);
        const fetchedOrders: Order[] = [];
        const activeIds: string[] = [];

        for (const item of savedItems) {
            try {
                const id = typeof item === 'object' ? item.id : item;

                if (!id || typeof id !== 'string' || id.includes('[object')) continue;

                const response = await OrderService.getOrderById(id);
                if (response.order.status !== 'DELIVERED' && response.order.status !== 'CANCELLED') {
                    fetchedOrders.push(response.order);
                    activeIds.push(id);
                }
            } catch (err) {
                console.error(`Falha ao carregar pedido do histórico local.`);
            }
        }

        localStorage.setItem('@LocalCommerce:guestOrders', JSON.stringify(activeIds));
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
        if (isAuthenticated) {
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
    }, [isAuthenticated, loadGuestHistory, orderId]);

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
        <div className="flex flex-col min-h-screen bg-slate-50 font-sans antialiased">
            <Navbar />

            <section className="py-4">
                <div className="container mx-auto px-4 max-w-sm">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
                        <input
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchSingleOrder(searchId)}
                            placeholder="Rastrear por ID..."
                            className="w-full pl-9 pr-20 py-2.5 rounded-xl outline-none text-xs font-bold bg-slate-200/40 focus:bg-slate-200 transition-all border-none"
                        />
                        <button
                            onClick={() => fetchSingleOrder(searchId)}
                            className="absolute right-1 top-1 bottom-1 bg-slate-900 text-white px-3 rounded-lg font-black text-[9px] uppercase tracking-tighter hover:bg-blue-600 transition"
                        >
                            BUSCAR
                        </button>
                    </div>
                </div>
            </section>

            <main className="flex-grow container mx-auto px-4 py-6 max-w-[1600px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    <div className="lg:col-span-8">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-40 bg-white rounded-[40px] border border-slate-200 shadow-sm">
                                <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Sincronizando...</p>
                            </div>
                        ) : currentOrder ? (
                            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h2 className="text-4xl font-black text-slate-900 mb-8 flex items-center gap-4 tracking-tighter uppercase">
                                    <PackageSearch size={36} className="text-blue-600" />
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
                            <div className="text-center py-40 bg-white rounded-[40px] border-2 border-dashed border-slate-200 shadow-inner">
                                <PackageSearch size={80} className="text-slate-200 mx-auto mb-6" />
                                <h3 className="text-2xl font-black text-slate-400 uppercase tracking-tighter">Selecione um pedido ao lado</h3>
                            </div>
                        )}
                    </div>

                    <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-8 h-full">
                        <div className="flex items-center justify-between px-2">
                            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3 tracking-tighter uppercase">
                                <History size={24} className="text-blue-600" />
                                {isAuthenticated ? "Histórico" : "Recentes"}
                            </h2>
                            <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-full text-[10px] font-black">
                                {history.length}
                            </span>
                        </div>

                        {!isAuthenticated && history.length > 0 && (
                            <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl mx-2">
                                <p className="text-[9px] text-amber-700 font-black uppercase leading-tight text-center">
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
                                            ? "border-blue-600 bg-blue-50 shadow-lg scale-[1.01]"
                                            : "border-transparent bg-white hover:border-slate-200 shadow-sm"
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-2.5">
                                            <span className={`font-mono font-black text-xs ${currentOrder?.id === order.id ? 'text-blue-600' : 'text-slate-400'}`}>
                                                #{order.id.split("-")[0].toUpperCase()}
                                            </span>
                                            <span className="font-black text-slate-900 text-lg tracking-tighter">
                                                R$ {order.total.toFixed(2)}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-3">
                                            <span className="bg-slate-100 group-hover:bg-white text-slate-600 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider">
                                                {order.items.reduce((acc, item) => acc + item.quantity, 0)} Itens
                                            </span>
                                            <span className="bg-slate-100 group-hover:bg-white text-slate-600 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider">
                                                {formatPaymentMethod(order.paymentMethod)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between items-center pt-3 border-t border-slate-100 group-hover:border-slate-200">
                                            <div className="flex items-center gap-1.5">
                                                <div className={`w-2 h-2 rounded-full ${order.status === 'DELIVERED' ? 'bg-green-500' : 'bg-amber-500'} animate-pulse`} />
                                                <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">
                                                    {formatOrderStatus(order.status)}
                                                </span>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400">
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="bg-white rounded-[24px] p-10 text-center border-2 border-dashed border-slate-200 opacity-50">
                                    <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Vazio</p>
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