import { QrCode, Copy, Info, CheckCircle, Truck, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { formatPaymentMethod } from "./OrderUtils";
import type { PixPayment } from "../../types/orderCheckoutResponse";
import type { PaymentMethod, OrderStatus } from "../../types/order";

type PaymentInstructionsProps = {
    total: number;
    method: PaymentMethod;
    status: OrderStatus;
    pixData?: PixPayment | null;
};

export function PaymentInstructions({ total, method, status, pixData }: PaymentInstructionsProps) {
    const pixKey = pixData?.qrCode || "Falha ao gerar código PIX";

    const copyPixKey = () => {
        const textToCopy = pixData?.qrCode || "";
        if (!textToCopy) {
            toast.error("Código PIX não disponível.");
            return;
        }
        navigator.clipboard.writeText(textToCopy);
        toast.success("Código PIX copiado!");
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-[32px] shadow-2xl p-6 flex flex-col justify-between items-center text-center w-full h-full text-white overflow-hidden border-b-8 border-b-blue-600/20">

            <div className="flex-grow flex flex-col justify-center w-full py-2">
                {status !== 'PENDING' ? (
                    <div className="space-y-4 animate-in zoom-in-95 duration-500">
                        <div className="bg-green-500 text-white p-5 rounded-full w-20 h-20 flex items-center justify-center mx-auto shadow-2xl shadow-green-500/20">
                            <CheckCircle size={44} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black uppercase tracking-tight">Pagamento Concluído</h3>
                            <p className="text-slate-300 text-lg font-medium">Seu pedido está sendo processado.</p>
                        </div>
                    </div>
                ) : method === "PIX" ? (
                    <div className="w-full flex flex-col items-center animate-in fade-in duration-700">
                        <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-black mb-3 uppercase tracking-[0.2em]">Ação Requerida</span>

                        <div className="bg-white p-4 rounded-[24px] mb-4 shadow-2xl">
                            {pixData?.qrCodeBase64 ? (
                                <img
                                    src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                                    alt="QR Code PIX"
                                    className="w-[180px] h-[180px] md:w-[200px] md:h-[200px] image-render-pixel"
                                />
                            ) : (
                                <QrCode size={180} className="text-slate-900" />
                            )}
                        </div>

                        <div className="w-full max-w-[300px]">
                            <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Código Copia e Cola</p>
                            <div className="bg-slate-800/40 border border-slate-700/50 p-3 rounded-xl mb-4 group hover:bg-slate-800 transition-colors">
                                <p className="text-xs font-mono text-blue-400 break-all leading-relaxed text-left max-h-[60px] overflow-y-auto custom-scrollbar">
                                    {pixKey}
                                </p>
                            </div>

                            <div className="flex flex-col gap-3">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-slate-400 text-xs font-bold uppercase">Total a pagar</span>
                                    <span className="text-blue-400 font-black text-2xl tracking-tighter">R$ {total.toFixed(2)}</span>
                                </div>
                                <button
                                    onClick={copyPixKey}
                                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 uppercase tracking-widest shadow-lg shadow-blue-600/20"
                                >
                                    <Copy size={18} /> Copiar Código
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="bg-white/5 text-white p-5 rounded-full w-16 h-16 flex items-center justify-center mx-auto border border-white/10">
                            <Info size={32} />
                        </div>
                        <div className="px-2">
                            <h3 className="text-2xl font-black tracking-tight mb-2 uppercase text-slate-100">Atenção</h3>
                            <p className="text-slate-300 text-base leading-relaxed mb-4">
                                Pagamento via <span className="text-white font-black underline decoration-blue-500 underline-offset-4">{formatPaymentMethod(method)}</span>.
                            </p>
                            <div className="p-5 bg-blue-600/5 rounded-2xl border border-blue-600/10 text-sm font-bold text-blue-400 italic leading-relaxed">
                                "Tenha o valor disponível para o entregador no momento da chegada."
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="w-full pt-4 border-t border-white/5 mt-2">
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col items-center">
                        <div className="flex items-center gap-1.5 text-blue-500">
                            <Truck size={14} />
                            <span className="text-xs font-black uppercase tracking-tighter">Prazo</span>
                        </div>
                        <p className="text-sm font-bold text-slate-200">Até 4 dias</p>
                    </div>
                    <div className="flex flex-col items-center border-l border-white/5">
                        <div className="flex items-center gap-1.5 text-blue-500">
                            <Clock size={14} />
                            <span className="text-xs font-black uppercase tracking-tighter">Horários</span>
                        </div>
                        <p className="text-sm font-bold text-slate-200 leading-tight">
                            Comercial
                        </p>
                    </div>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 3px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
            `}</style>
        </div>
    );
}