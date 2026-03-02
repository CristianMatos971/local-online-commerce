import { Truck, Clock } from "lucide-react";

export function DeliveryAnnouncement() {
    return (
        <div className="bg-slate-900 text-slate-200">
            <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-center gap-6 text-[11px] uppercase tracking-[0.1em] font-bold">
                <div className="flex items-center gap-2">
                    <Truck size={14} className="text-blue-400" />
                    <span>Frete <span className="text-white">Grátis</span> acima de R$ 15,00</span>
                </div>
                <div className="flex items-center gap-2 opacity-80">
                    <Clock size={14} />
                    <span>Entrega em até 2 dias úteis</span>
                </div>
            </div>
        </div>
    );
}