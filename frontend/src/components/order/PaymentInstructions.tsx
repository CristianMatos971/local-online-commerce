import { QrCode, Copy, Info, CheckCircle, Truck, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { formatPaymentMethod } from "./OrderUtils";

export function PaymentInstructions({ total, method, status }: { total: number, method: string, status: string }) {
    const pixKey = "(67) 999972643";

    const copyPixKey = () => {
        navigator.clipboard.writeText(pixKey);
        toast.success("Chave PIX copiada!");
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-[32px] shadow-2xl p-8 flex flex-col justify-between items-center text-center w-full h-[550px] text-white">

            <div className="flex-grow flex flex-col justify-center w-full">
                {status !== 'PENDING' ? (
                    <div className="space-y-6 animate-in zoom-in-95 duration-500">
                        <div className="bg-green-500 text-white p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto shadow-2xl shadow-green-500/20">
                            <CheckCircle size={48} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black uppercase tracking-tight">Pagamento Concluído</h3>
                            <p className="text-slate-400 mt-2 font-medium">Seu pedido está sendo processado.</p>
                        </div>
                    </div>
                ) : method === "PIX" ? (
                    <div className="w-full flex flex-col items-center">
                        <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-[10px] font-black mb-4 uppercase tracking-[0.2em]">Ação Requerida</span>
                        <h3 className="text-2xl font-black mb-2 tracking-tight">Pague com PIX</h3>

                        <div className="flex flex-col mb-4">
                            <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Chave Celular</span>
                            <span className="text-lg font-mono font-black text-white">{pixKey}</span>
                            <span className="text-blue-400 font-black text-sm mt-1 uppercase">Total: R$ {total.toFixed(2)}</span>
                        </div>

                        <div className="bg-white p-4 rounded-[24px] mb-6 shadow-2xl">
                            <QrCode size={150} className="text-slate-900" />
                        </div>

                        <div className="w-full max-w-xs">
                            <button onClick={copyPixKey} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-xs flex items-center justify-center gap-3 hover:bg-blue-700 transition active:scale-95 uppercase tracking-widest">
                                <Copy size={18} /> Copiar Código
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="bg-white/10 text-white p-6 rounded-full w-20 h-20 flex items-center justify-center mx-auto border border-white/10">
                            <Info size={32} />
                        </div>
                        <div className="px-4">
                            <h3 className="text-2xl font-black tracking-tight mb-2 uppercase">Atenção</h3>
                            <p className="text-slate-400 text-base leading-relaxed">
                                Pagamento via <span className="text-white font-black underline decoration-blue-500 underline-offset-4">{formatPaymentMethod(method)}</span>.
                            </p>
                            <div className="mt-6 p-5 bg-white/5 rounded-2xl border border-white/5 text-[13px] font-bold text-blue-400 italic">
                                "Tenha o valor disponível para agilizar sua entrega no momento da chegada do entregador."
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="w-full pt-2 border-t border-white/10 mt-1 ">
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center gap-2">
                        <div className="flex items-center gap-2 text-blue-400">
                            <Truck size={16} />
                            <span className="text-[16px] font-black uppercase tracking-tighter">Prazo</span>
                        </div>
                        <p className="text-[16px] font-bold text-slate-200">Até 4 dias úteis</p>
                    </div>
                    <div className="flex flex-col items-center gap-2 border-l border-white/10">
                        <div className="flex items-center gap-2 text-blue-400">
                            <Clock size={16} />
                            <span className="text-[16px] font-black uppercase tracking-tighter">Horários</span>
                        </div>
                        <p className="text-[16px] font-bold text-slate-200 leading-tight">
                            08:00 - 12:00<br />14:00 - 18:00
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}