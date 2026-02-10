import type { Order } from "../../types/Order";
import Pagination from "../../components/ui/Pagination";
import { Eye, ChevronDown } from "lucide-react";

const ORDER_STATUS_OPTIONS = [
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
    onUpdateStatus: (id: string, status: string) => void;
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
            <div className="bg-white rounded-[40px] shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/80 border-b border-slate-100">
                            <tr className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">
                                <th className="p-8">Identificação / Cliente</th>
                                <th className="p-8">Data da Venda</th>
                                <th className="p-8">Total Líquido</th>
                                <th className="p-8">Gestão de Status</th>
                                <th className="p-8 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                                            <p className="text-slate-400 font-black text-sm uppercase tracking-widest">Carregando Pedidos...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-32 text-center">
                                        <p className="text-slate-400 font-black text-sm uppercase tracking-widest">Nenhum pedido processado.</p>
                                    </td>
                                </tr>
                            ) : (
                                orders.map(order => (
                                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="p-8">
                                            <div className="flex flex-col gap-1">
                                                <span className="font-black text-slate-900 text-lg tracking-tight">
                                                    ID: {order.id}
                                                </span>
                                                <span className="text-sm text-slate-500 font-bold uppercase tracking-tighter">
                                                    {order.clientName}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-8 text-base text-slate-600 font-semibold italic">
                                            {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                                        </td>
                                        <td className="p-8">
                                            <span className="text-xl font-black text-slate-900 tracking-tighter">
                                                R$ {order.total.toFixed(2)}
                                            </span>
                                        </td>
                                        <td className="p-8">
                                            <div className="relative inline-block w-48">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => onUpdateStatus(order.id, e.target.value)}
                                                    className={`w-full appearance-none pl-4 pr-10 py-3 rounded-2xl font-black text-xs uppercase tracking-wider border-2 transition-all cursor-pointer focus:ring-4 focus:ring-blue-500/10 ${order.status === 'PAID' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                                                        order.status === 'DELIVERED' ? 'bg-green-50 border-green-200 text-green-700' :
                                                            order.status === 'CANCELLED' ? 'bg-red-50 border-red-200 text-red-700' : order.status === 'SHIPPED' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
                                                                'bg-slate-50 border-slate-200 text-slate-600'
                                                        }`}
                                                >
                                                    {ORDER_STATUS_OPTIONS.map(opt => (
                                                        <option key={opt.value} value={opt.value} className="bg-white text-slate-900">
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
                                                    className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-slate-900/10"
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
                <div className="bg-white p-8 rounded-[32px] border border-slate-200 flex justify-center shadow-sm">
                    <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
                </div>
            )}
        </div>
    );
}