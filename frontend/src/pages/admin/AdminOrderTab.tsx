import type { Order, OrderStatus } from "../../types/order";
import Pagination from "../../components/ui/Pagination";
import { Eye, ChevronDown } from "lucide-react";

const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
    { value: 'PENDING', label: 'Pendente' },
    { value: 'PAID', label: 'Pago - Aguardando entrega' },
    { value: 'SHIPPED', label: 'Enviado' },
    { value: 'DELIVERED', label: 'Entregue' },
    { value: 'CANCELLED', label: 'Cancelado' }
];

interface Props {
    orders: Order[];
    page: number;
    totalPages: number;
    onPageChange: (p: number) => void;
    onEdit: (order: Order) => void;
    onUpdateStatus: (id: string, status: OrderStatus) => void | Promise<void>;
    isLoading: boolean;
}

export function AdminOrderTab({
    orders,
    page,
    totalPages,
    onPageChange,
    onEdit,
    onUpdateStatus,
    isLoading
}: Props) {
    return (
        <div className="flex flex-col gap-8 animate-in fade-in duration-500">
            <div className="bg-zinc-300/50 rounded-[40px] shadow-sm border border-zinc-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-zinc-300/60 border-b border-zinc-300">
                            <tr className="text-zinc-400 font-black text-xs uppercase tracking-[0.2em]">
                                <th className="p-8">Identificação / Cliente</th>
                                <th className="p-8">Data da Venda</th>
                                <th className="p-8">Total Líquido</th>
                                <th className="p-8">Gestão de Status</th>
                                <th className="p-8 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-300">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                            <p className="text-zinc-400 font-black text-sm uppercase tracking-widest">Carregando Pedidos...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-32 text-center">
                                        <p className="text-zinc-400 font-black text-sm uppercase tracking-widest">Nenhum pedido processado.</p>
                                    </td>
                                </tr>
                            ) : (
                                orders.map(order => (
                                    <tr key={order.id} className="hover:bg-zinc-300/60 transition-colors group">
                                        <td className="p-8">
                                            <div className="flex flex-col gap-1">
                                                <span className="font-black text-zinc-800 text-lg tracking-tight">
                                                    ID: {order.id}
                                                </span>
                                                <span className="text-sm text-zinc-500 font-bold uppercase tracking-tighter">
                                                    {order.clientName}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-8 text-base text-zinc-500 font-semibold italic">
                                            {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                                        </td>
                                        <td className="p-8">
                                            <span className="text-xl font-black text-zinc-800 tracking-tighter">
                                                R$ {order.total.toFixed(2)}
                                            </span>
                                        </td>
                                        <td className="p-8">
                                            <div className="relative inline-block w-48">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                                                    className={`w-full appearance-none pl-4 pr-10 py-3 rounded-2xl font-black text-xs uppercase tracking-wider border-2 transition-all cursor-pointer focus:bg-zinc-100 focus:ring-4 focus:ring-indigo-500/10 ${order.status === 'PAID' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' :
                                                        order.status === 'DELIVERED' ? 'bg-zinc-300/60 border-indigo-400 text-indigo-600' :
                                                            order.status === 'CANCELLED' ? 'bg-red-50 border-red-200 text-red-700' : order.status === 'SHIPPED' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
                                                                'bg-zinc-300/60 border-zinc-400 text-zinc-500'
                                                        }`}
                                                >
                                                    {ORDER_STATUS_OPTIONS.map(opt => (
                                                        <option key={opt.value} value={opt.value} className="bg-zinc-300/50 text-zinc-800">
                                                            {opt.label}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50" />
                                            </div>
                                        </td>
                                        <td className="p-8">
                                            <div className="flex justify-end">
                                                <button
                                                    onClick={() => onEdit(order)}
                                                    className="flex items-center gap-2 bg-zinc-700 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all active:scale-95 shadow-lg shadow-zinc-400/20"
                                                >
                                                    <Eye size={16} />
                                                    <span>Detalhes</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {totalPages > 0 && (
                <div className="bg-zinc-300/50 p-8 rounded-[32px] border border-zinc-300 flex justify-center shadow-sm">
                    <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
                </div>
            )}
        </div>
    );
}