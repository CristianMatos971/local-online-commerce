import { useState, useEffect } from "react";
import { X, Package, MapPin, Phone, Mail, User, CreditCard, RefreshCw, CheckCircle, Truck } from "lucide-react";
import { adminService } from "../../services/adminService";
import { formatOrderStatus } from "./OrderUtils";
import type { Order } from "../../types/Order";
import toast from "react-hot-toast";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    orderId: string | null;
    onUpdateStatus: (id: string, status: string) => Promise<void>;
}

export function OrderDetailsModal({ isOpen, onClose, orderId, onUpdateStatus }: Props) {
    const [order, setOrder] = useState<Order | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        if (isOpen && orderId) {
            fetchOrderDetails();
        } else {
            setOrder(null);
        }
    }, [isOpen, orderId]);

    const fetchOrderDetails = async () => {
        if (!orderId) return;
        setIsLoading(true);
        try {
            const data = await adminService.getOrderDetails(orderId);
            setOrder(data);
            console.log(data);
        } catch (error) {
            toast.error("Erro ao carregar detalhes do pedido.");
            onClose();
        } finally {
            setIsLoading(false);
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        if (!order) return;
        setIsUpdating(true);
        try {
            await onUpdateStatus(order.id, newStatus);
            await fetchOrderDetails();
        } finally {
            setIsUpdating(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">

                <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Detalhes da Venda</h3>
                            {order && (
                                <span className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-sm font-black">
                                    #{order.id.split('-')[0].toUpperCase()}
                                </span>
                            )}
                        </div>
                        <p className="text-slate-500 text-base font-bold uppercase tracking-wider">Painel de Gestão Operacional</p>
                    </div>
                    <button onClick={onClose} className="p-4 hover:bg-slate-200 text-slate-400 rounded-2xl transition-all active:scale-90">
                        <X size={32} />
                    </button>
                </div>

                <div className="p-10 max-h-[80vh] overflow-y-auto">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-24 gap-6">
                            <RefreshCw size={56} className="text-blue-500 animate-spin" />
                            <p className="text-slate-500 font-black text-sm uppercase tracking-[0.2em]">Sincronizando Banco de Dados...</p>
                        </div>
                    ) : order && (
                        <div className="space-y-10">

                            <section className="bg-slate-900 p-8 rounded-[32px] flex flex-col md:flex-row justify-between items-center gap-8 shadow-xl">
                                <div className="text-center md:text-left">
                                    <p className="text-slate-400 font-black text-xs uppercase tracking-[0.2em] mb-3">Status Atual do Processamento</p>
                                    <div className="flex items-center gap-3 justify-center md:justify-start">
                                        <div className={`w-3 h-3 rounded-full animate-pulse ${order.status === 'DELIVERED' ? 'bg-green-400' : 'bg-blue-400'}`} />
                                        <span className="text-2xl font-black text-white uppercase tracking-tight">
                                            {formatOrderStatus(order.status)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap justify-center gap-4">
                                    {order.status === 'PAID' && (
                                        <button
                                            disabled={isUpdating}
                                            onClick={() => handleStatusChange('SHIPPED')}
                                            className="flex items-center gap-3 bg-blue-500 hover:bg-blue-400 text-white px-8 py-4 rounded-2xl text-sm font-black transition-all disabled:opacity-50 hover:shadow-lg hover:shadow-blue-500/30 uppercase tracking-wider"
                                        >
                                            <Truck size={20} /> Despachar Pedido
                                        </button>
                                    )}
                                    {order.status === 'SHIPPED' && (
                                        <button
                                            disabled={isUpdating}
                                            onClick={() => handleStatusChange('DELIVERED')}
                                            className="flex items-center gap-3 bg-green-500 hover:bg-green-400 text-white px-8 py-4 rounded-2xl text-sm font-black transition-all disabled:opacity-50 hover:shadow-lg hover:shadow-green-500/30 uppercase tracking-wider"
                                        >
                                            <CheckCircle size={20} /> Confirmar Entrega
                                        </button>
                                    )}
                                </div>
                            </section>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                                <div className="space-y-8">
                                    <div className="space-y-4">
                                        <h4 className="flex items-center gap-3 text-slate-400 font-black text-xs uppercase tracking-[0.2em]">
                                            <User size={18} /> Dados do Comprador
                                        </h4>
                                        <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 space-y-3">
                                            <p className="text-xl font-black text-slate-900 leading-none">{order.clientName}</p>
                                            <div className="space-y-1">
                                                <p className="flex items-center gap-3 text-base text-slate-600 font-medium">
                                                    <Mail size={16} className="text-slate-400" /> {order.clientEmail}
                                                </p>
                                                <p className="flex items-center gap-3 text-base text-slate-600 font-medium">
                                                    <Phone size={16} className="text-slate-400" /> {order.clientPhone}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="flex items-center gap-3 text-slate-400 font-black text-xs uppercase tracking-[0.2em]">
                                            <MapPin size={18} /> Endereço de Destino
                                        </h4>
                                        <div className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 text-base text-slate-700 leading-relaxed font-medium">
                                            <p className="text-lg font-black text-slate-900 mb-1">{order.address}, {order.number}</p>
                                            <p>{order.neighborhood}</p>
                                            <p>{order.city} — {order.state}</p>
                                            <p className="font-black text-blue-600 mt-2">CEP: {order.cep}</p>
                                            {order.complement && (
                                                <div className="mt-4 p-3 bg-white rounded-xl border border-slate-200 text-sm italic text-slate-500">
                                                    Nota: {order.complement}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="flex items-center gap-3 text-slate-400 font-black text-xs uppercase tracking-[0.2em]">
                                        <Package size={18} /> Itens da Remessa
                                    </h4>
                                    <div className="border border-slate-200 rounded-[28px] overflow-hidden divide-y divide-slate-100 shadow-sm">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="p-5 bg-white flex justify-between items-center hover:bg-slate-50 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="bg-slate-900 text-white w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shadow-lg">
                                                        {item.quantity}x
                                                    </div>
                                                    <div>
                                                        <p className="text-base font-black text-slate-900 leading-tight">
                                                            {item.productName || "Produto"}
                                                        </p>
                                                        <p className="text-[10px] text-blue-500 font-bold uppercase mt-1 tracking-tighter">
                                                            ID: {item.productId ? item.productId : "Desconecido"}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-end">
                                                    <span className="text-lg font-black text-slate-900 tracking-tighter">
                                                        R$ {(item.priceAtPurchase * item.quantity).toFixed(2)}
                                                    </span>
                                                    <button
                                                        onClick={() => {
                                                            console.log("Localizar produto no estoque:", item.productId);
                                                        }}
                                                        className="text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest mt-1"
                                                    >
                                                        Ver no estoque
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-6 p-8 bg-blue-600 rounded-[32px] text-white flex flex-col sm:flex-row justify-between items-center gap-4 shadow-xl shadow-blue-600/20">
                                        <div className="flex items-center gap-4">
                                            <div className="p-4 bg-white/20 rounded-2xl">
                                                <CreditCard size={24} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black uppercase text-blue-200 tracking-widest mb-1">Método de Cobrança</p>
                                                <p className="text-lg font-black">{order.paymentMethod}</p>
                                            </div>
                                        </div>
                                        <div className="text-center sm:text-right">
                                            <p className="text-xs font-black uppercase text-blue-200 tracking-widest mb-1">Total Liquidado</p>
                                            <p className="text-4xl font-black tracking-tighter leading-none">R$ {order.total.toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}