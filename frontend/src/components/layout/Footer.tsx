import { Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
    return (
        <footer className="bg-blue-900 text-blue-100 mt-16 border-t border-blue-800">
            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    {/* Sobre */}
                    <div className="space-y-4">
                        <h4 className="text-white font-bold text-lg">LocalCommerce</h4>
                        <p className="opacity-70 text-sm leading-relaxed">
                            Sua vitrine local digital. Conectando você aos melhores produtos com entrega rápida e gratuita e suporte humanizado.
                        </p>
                    </div>

                    {/* Contato Suporte */}
                    <div className="space-y-4">
                        <h4 className="text-white font-bold text-lg">Suporte ao Cliente</h4>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-3 opacity-80 hover:opacity-100 transition-opacity">
                                <Mail size={18} className="text-blue-400" />
                                <a href="mailto:suporte@localcommerce.com">suporte@localcommerce.com</a>
                            </li>
                            <li className="flex items-center gap-3 opacity-80 hover:opacity-100 transition-opacity">
                                <Phone size={18} className="text-blue-400" />
                                <a href="tel:+5567999972643">(67) 99997-2643</a>
                            </li>
                        </ul>
                    </div>

                    {/* Localização/Info */}
                    <div className="space-y-4">
                        <h4 className="text-white font-bold text-lg">Institucional</h4>
                        <div className="flex items-start gap-3 opacity-80">
                            <MapPin size={18} className="text-blue-400 mt-1" />
                            <span className="text-sm">Deodápolis, MS - Brasil</span>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-blue-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
                    <span className="opacity-50">
                        © 2026 LocalCommerce. Todos os direitos reservados.
                    </span>

                    <span className="opacity-60 italic">
                        Desenvolvido por <strong className="opacity-90 not-italic">Cristian Matos</strong>
                    </span>
                </div>
            </div>
        </footer>
    );
}