import { Truck, Clock } from "lucide-react";

export function DeliveryAnnouncement() {
    return (
        <div className="bg-blue-600 text-white border-b border-blue-700">
            <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-col sm:flex-row items-center justify-center gap-4 text-sm font-medium">
                <div className="flex items-center gap-2">
                    <Truck size={18} className="text-green-400" />
                    <span>
                        Frete <strong>GRÁTIS</strong> para pedidos acima de <strong>R$ 15,00</strong>
                    </span>
                </div>

                <span className="hidden sm:block text-blue-400">|</span>

                <div className="flex items-center gap-2">
                    <Clock size={18} className="text-blue-200" />
                    <span>Entrega em até <strong>2 dias úteis</strong> para Deodápolis e região</span>
                </div>
            </div>
        </div>
    );
}