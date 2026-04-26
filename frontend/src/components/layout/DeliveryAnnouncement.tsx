import { useEffect, useState } from "react";
import { Truck, Clock } from "lucide-react";
import { OrderService } from "../../services/orderService";

export function DeliveryAnnouncement() {
    const [minOrderValue, setMinOrderValue] = useState<number | null>(null);

    useEffect(() => {
        let isMounted = true;

        const loadOrderConfig = async () => {
            try {
                const config = await OrderService.getOrderConfig();
                if (isMounted) {
                    setMinOrderValue(config.minOrderValue);
                }
            } catch {
                if (isMounted) {
                    setMinOrderValue(null);
                }
            }
        };

        loadOrderConfig();

        return () => {
            isMounted = false;
        };
    }, []);

    const shippingThresholdLabel = minOrderValue !== null
        ? `R$ ${minOrderValue.toFixed(2).replace(".", ",")}`
        : "R$ --,--";

    return (
        <div className="bg-slate-900 text-slate-200">
            <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-center gap-6 text-[11px] uppercase tracking-[0.1em] font-bold">
                <div className="flex items-center gap-2">
                    <Truck size={14} className="text-blue-400" />
                    <span>Frete <span className="text-white">Grátis</span> acima de {shippingThresholdLabel}</span>
                </div>
                <div className="flex items-center gap-2 opacity-80">
                    <Clock size={14} />
                    <span>Entrega em até 2 dias úteis</span>
                </div>
            </div>
        </div>
    );
}