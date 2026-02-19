import { Link } from "react-router-dom";
import { ShoppingCart, Store, LogOut, Package, ShieldCheck, UserCircle } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { DeliveryAnnouncement } from "./DeliveryAnnouncement"

export function Navbar() {
    const { cartTotalItems } = useCart();
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <>
            <header className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-3 md:py-5 flex items-center justify-between">

                    <div className="flex items-center gap-2 md:gap-4">
                        {isAuthenticated && user?.role === 'ADMIN' && (
                            <Link
                                to="/admin"
                                className="flex items-center justify-center p-2 bg-amber-500 hover:bg-amber-400 text-blue-900 rounded-xl transition-all shadow-lg"
                                title="Painel Admin"
                            >
                                <ShieldCheck size={20} />
                                <span className="hidden lg:inline ml-2 font-black text-[10px] uppercase tracking-wider">Admin</span>
                            </Link>
                        )}

                        <Link to="/" className="flex items-center gap-2 group">
                            <Store className="text-blue-400 group-hover:scale-110 transition" size={24} />
                            <h1 className="text-lg md:text-2xl font-black tracking-tighter leading-none">
                                Local<span className="text-blue-400">Commerce</span>
                            </h1>
                        </Link>
                    </div>

                    <div className="flex items-center gap-1 md:gap-3">

                        <Link
                            to="/orders"
                            className="p-2 md:px-4 md:py-2 hover:bg-blue-800 rounded-xl transition-colors flex items-center gap-2 group"
                            title="Meus Pedidos"
                        >
                            <Package size={20} className="text-blue-400 group-hover:text-white transition-colors" />
                            <span className="hidden md:inline font-bold text-sm">Pedidos</span>
                        </Link>

                        <Link
                            to="/cart"
                            className="relative p-2 md:px-4 md:py-2 hover:bg-blue-800 rounded-xl transition-all flex items-center gap-2 group"
                        >
                            <ShoppingCart size={20} className="group-hover:rotate-12 transition-transform" />
                            <span className="hidden md:inline font-bold text-sm">Carrinho</span>

                            {cartTotalItems > 0 && (
                                <span className="absolute top-0 right-0 md:top-1 md:right-2 bg-red-500 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-blue-900">
                                    {cartTotalItems}
                                </span>
                            )}
                        </Link>

                        <div className="w-px h-6 bg-blue-800/50 mx-1" />

                        {isAuthenticated ? (
                            <div className="flex items-center gap-1 md:gap-2">
                                <Link
                                    to="/complete-profile"
                                    className="p-2 md:px-4 md:py-2 hover:bg-blue-800 rounded-xl transition-all flex items-center gap-2 group text-blue-400 hover:text-white"
                                    title="Meu Perfil"
                                >
                                    <UserCircle size={22} />
                                    <div className="hidden lg:flex flex-col items-start leading-none">
                                        <span className="text-[9px] uppercase font-black tracking-widest mb-1">Meu Perfil</span>
                                        <span className="text-xs font-bold truncate max-w-[80px] opacity-80">{user?.email.split('@')[0]}</span>
                                    </div>
                                </Link>

                                <button
                                    onClick={logout}
                                    className="p-2 hover:bg-red-500/20 text-red-400 rounded-xl transition-all"
                                    title="Sair"
                                >
                                    <LogOut size={20} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-1">
                                <Link
                                    to="/login"
                                    className="p-2 md:px-4 text-xs font-black uppercase tracking-wider hover:text-blue-400 transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="hidden sm:block px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white rounded-xl transition-all text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-500/20"
                                >
                                    Criar conta
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </header>
            <DeliveryAnnouncement />
        </>
    );
}