import { Mail, Phone, MapPin, Store } from "lucide-react";
import { SiFacebook, SiInstagram } from "react-icons/si";
import { Link } from "react-router-dom";

export function Footer() {
    return (
        <footer className="bg-slate-950 text-slate-400 mt-24 border-t border-slate-900">
            <div className="max-w-7xl mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

                    {/* Branding e Sobre */}
                    <div className="col-span-1 md:col-span-1 space-y-6">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="bg-blue-600 p-1.5 rounded-lg">
                                <Store className="text-white" size={18} />
                            </div>
                            <span className="text-xl font-black tracking-tight text-white">
                                Local<span className="text-blue-500">Commerce</span>
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed opacity-80">
                            Sua vitrine local digital. Conectando você aos melhores produtos com curadoria e entrega rápida.
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="hover:text-blue-500 transition-colors"><SiInstagram size={20} /></a>
                            <a href="#" className="hover:text-blue-500 transition-colors"><SiFacebook size={20} /></a>
                        </div>
                    </div>

                    {/* Links Rápidos */}
                    <div className="space-y-6">
                        <h4 className="text-white font-bold text-sm uppercase tracking-widest">Navegação</h4>
                        <ul className="space-y-4 text-sm">
                            <li><Link to="/" className="hover:text-white transition-colors">Início</Link></li>
                            <li><Link to="/orders" className="hover:text-white transition-colors">Meus Pedidos</Link></li>
                            <li><Link to="/cart" className="hover:text-white transition-colors">Carrinho</Link></li>
                        </ul>
                    </div>

                    {/* Contato Suporte */}
                    <div className="space-y-6">
                        <h4 className="text-white font-bold text-sm uppercase tracking-widest">Suporte</h4>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-center gap-3 group">
                                <Mail size={16} className="text-blue-500" />
                                <a href="mailto:suporte@localcommerce.com" className="group-hover:text-white transition-colors">suporte@localcommerce.com</a>
                            </li>
                            <li className="flex items-center gap-3 group">
                                <Phone size={16} className="text-blue-500" />
                                <a href="tel:+5567999972643" className="group-hover:text-white transition-colors">(67) 99997-2643</a>
                            </li>
                        </ul>
                    </div>

                    {/* Localização */}
                    <div className="space-y-6">
                        <h4 className="text-white font-bold text-sm uppercase tracking-widest">Onde Estamos</h4>
                        <div className="flex items-start gap-3 text-sm">
                            <MapPin size={16} className="text-blue-500 mt-1" />
                            <span className="leading-relaxed">
                                Deodápolis, MS<br />
                                Mato Grosso do Sul, Brasil
                            </span>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-6 text-[11px] font-medium uppercase tracking-[0.15em] opacity-50">
                    <span>© 2026 LocalCommerce. Direitos Reservados.</span>
                    <span className="flex items-center gap-2">
                        Crafted by <span className="text-white font-black">Cristian Matos</span>
                    </span>
                </div>
            </div>
        </footer>
    );
}