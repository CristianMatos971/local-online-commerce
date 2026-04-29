import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, Store, LogOut, Package, ShieldCheck, UserCircle, Menu, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { DeliveryAnnouncement } from "./DeliveryAnnouncement"

export function Navbar() {
    const { cartTotalItems } = useCart();
    const { user, isAuthenticated, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [isMenuOpen]);

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <>
            <header className="bg-slate-950 text-slate-300 sticky top-0 z-50 border-b border-slate-900 shadow-2xl">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-3">

                    <div className="flex items-center gap-6 min-w-0">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="bg-blue-600 p-1.5 rounded-lg group-hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20">
                                <Store className="text-white" size={20} />
                            </div>
                            <h1 className="text-xl font-black tracking-tight text-white truncate">
                                Local<span className="text-blue-500">Commerce</span>
                            </h1>
                        </Link>

                        {isAuthenticated && user?.role === 'ADMIN' && (
                            <Link
                                to="/admin"
                                className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20 hover:bg-amber-500 hover:text-slate-950 transition-all text-xs font-bold uppercase tracking-wider"
                            >
                                <ShieldCheck size={14} />
                                Painel Admin
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center gap-2 md:hidden">
                        <Link
                            to="/cart"
                            className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-all flex items-center gap-2 font-medium text-sm group"
                        >
                            <ShoppingCart size={20} className="group-hover:rotate-12 transition-transform" />
                            {cartTotalItems > 0 && (
                                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full ring-2 ring-slate-950">
                                    {cartTotalItems}
                                </span>
                            )}
                        </Link>

                        <button
                            onClick={() => setIsMenuOpen(true)}
                            className="p-2 text-slate-300 hover:text-white hover:bg-slate-900 rounded-xl transition-all"
                            aria-label="Abrir menu"
                        >
                            <Menu size={22} />
                        </button>
                    </div>

                    <div className="hidden md:flex items-center gap-2">
                        <Link
                            to="/orders"
                            className="p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-all flex items-center gap-2 font-medium text-sm"
                        >
                            <Package size={20} />
                            <span className="hidden md:inline">Pedidos</span>
                        </Link>

                        <Link
                            to="/cart"
                            className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-all flex items-center gap-2 font-medium text-sm group"
                        >
                            <ShoppingCart size={20} className="group-hover:rotate-12 transition-transform" />
                            <span className="hidden md:inline">Carrinho</span>
                            {cartTotalItems > 0 && (
                                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full ring-2 ring-slate-950">
                                    {cartTotalItems}
                                </span>
                            )}
                        </Link>

                        <div className="w-px h-6 bg-slate-800 mx-2" />

                        {isAuthenticated ? (
                            <div className="flex items-center gap-2">
                                <Link
                                    to="/complete-profile"
                                    className="flex items-center gap-3 p-1 pr-3 hover:bg-slate-900 rounded-full transition-all border border-transparent hover:border-slate-800"
                                >
                                    <div className="w-8 h-8 bg-blue-600/20 text-blue-500 rounded-full flex items-center justify-center">
                                        <UserCircle size={20} />
                                    </div>
                                    <span className="hidden lg:inline text-xs font-bold text-slate-200">
                                        {user?.email.split('@')[0]}
                                    </span>
                                </Link>
                                <button
                                    onClick={logout}
                                    className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                    title="Sair"
                                >
                                    <LogOut size={20} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link
                                    to="/login"
                                    className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-sm font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                                >
                                    Criar conta
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {isMenuOpen && (
                    <>
                        <button
                            type="button"
                            className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-sm md:hidden"
                            onClick={closeMenu}
                            aria-label="Fechar menu"
                        />
                        <aside className="fixed right-0 top-0 z-50 h-full w-[86vw] max-w-sm bg-slate-950 border-l border-slate-800 shadow-2xl md:hidden">
                            <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
                                <div>
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-black">Navegação</p>
                                    <h2 className="text-lg font-black text-white">Menu</h2>
                                </div>
                                <button
                                    onClick={closeMenu}
                                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-all"
                                    aria-label="Fechar menu"
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            <nav className="p-5 flex flex-col gap-3">
                                <Link
                                    to="/orders"
                                    onClick={closeMenu}
                                    className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-slate-100 font-bold"
                                >
                                    <Package size={18} />
                                    Pedidos
                                </Link>

                                {isAuthenticated && user?.role === 'ADMIN' && (
                                    <Link
                                        to="/admin"
                                        onClick={closeMenu}
                                        className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold"
                                    >
                                        <ShieldCheck size={18} />
                                        Painel Admin
                                    </Link>
                                )}

                                {isAuthenticated ? (
                                    <>
                                        <Link
                                            to="/complete-profile"
                                            onClick={closeMenu}
                                            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-slate-100 font-bold"
                                        >
                                            <UserCircle size={18} />
                                            {user?.email.split('@')[0]}
                                        </Link>
                                        <button
                                            onClick={() => {
                                                closeMenu();
                                                logout();
                                            }}
                                            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-red-500/10 text-red-300 border border-red-500/20 font-bold text-left"
                                        >
                                            <LogOut size={18} />
                                            Sair
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            to="/login"
                                            onClick={closeMenu}
                                            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-slate-100 font-bold"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/register"
                                            onClick={closeMenu}
                                            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-blue-600 text-white font-bold"
                                        >
                                            Criar conta
                                        </Link>
                                    </>
                                )}
                            </nav>
                        </aside>
                    </>
                )}
            </header>
            <DeliveryAnnouncement />
        </>
    );
}