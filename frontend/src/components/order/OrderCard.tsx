import { MessageCircle } from "lucide-react";
import type { Order } from "../../types/order";
import { formatOrderStatus } from "./OrderUtils";

export function OrderCard({ order }: { order: Order }) {
    return (
        <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm flex flex-col w-full h-[550px]">
            <div className={`p-6 flex justify-between items-center border-b border-slate-100`}>
                <div className="flex items-center gap-3 font-black text-slate-900">
                    <span className="uppercase text-sm tracking-widest">{formatOrderStatus(order.status)}</span>
                </div>
                <span className="text-xs font-mono font-bold text-slate-400 bg-white/60 px-3 py-1 rounded-full">
                    ID: {order.id}
                </span>
            </div>

            <div className="p-8 flex-grow flex flex-col overflow-hidden">
                <p className="text-[16px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Itens do Pedido</p>

                <div className="flex-grow overflow-y-auto pr-3 custom-scrollbar space-y-4 mb-6">
                    {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:bg-slate-100 transition-colors">
                            <div className="flex items-center gap-5">
                                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden flex-shrink-0">
                                    <img src={item.imageUrl || "/placeholder.png"} alt="" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="font-black text-slate-900 text-base leading-tight">{item.productName}</p>
                                    <p className="text-sm text-slate-500 font-bold">{item.quantity} unidade(s)</p>
                                </div>
                            </div>
                            <span className="font-black text-slate-900 text-base">R$ {(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
                        </div>
                    ))}
                </div>

                <div className="pt-6 border-t-2 border-dashed border-slate-100">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-[16px] font-black text-slate-400 uppercase tracking-widest mb-1">Total a Pagar</p>
                            <p className="text-4xl font-black text-blue-600 tracking-tighter">R$ {order.total.toFixed(2)}</p>
                        </div>
                        <a href={`https://wa.me/55999999999`} target="_blank" rel="noreferrer"
                            className="flex items-center gap-3 bg-green-500 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-green-600 transition shadow-xl shadow-green-100 active:scale-95 uppercase">
                            <MessageCircle size={22} /> Suporte
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}