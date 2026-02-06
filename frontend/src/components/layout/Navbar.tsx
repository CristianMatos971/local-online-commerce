import { Link } from "react-router-dom";
import { ShoppingCart, User, Store, LogOut, Settings } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

export function Navbar() {
    const { cartTotalItems } = useCart();
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <header className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 py-4 md:py-5 flex items-center justify-between">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <Store className="text-blue-400 group-hover:scale-110 transition" size={28} />
                    <h1 className="text-xl md:text-2xl font-black tracking-tighter">
                        Local<span className="text-blue-400">Commerce</span>
                    </h1>
                </Link>

                {/* Navbar Actions */}
                <div className="flex items-center gap-2 md:gap-4">

                    {/* Cart */}
                    <Link
                        to="/cart"
                        className="relative p-2 md:px-4 md:py-2 bg-blue-800 hover:bg-blue-700 rounded-xl transition-all flex items-center gap-2 border border-blue-700/50 shadow-inner group"
                    >
                        <ShoppingCart size={22} className="group-hover:rotate-12 transition-transform" />
                        <span className="hidden md:inline font-bold text-sm">Carrinho</span>

                        {cartTotalItems > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-blue-900 animate-in zoom-in">
                                {cartTotalItems}
                            </span>
                        )}
                    </Link>

                    <div className="hidden md:block w-px h-8 bg-blue-800 mx-2" />

                    {isAuthenticated ? (
                        <div className="flex items-center gap-2">
                            {user?.role === 'ADMIN' && (
                                <Link
                                    to="/admin"
                                    className="p-2 hover:bg-blue-800 rounded-xl transition-colors"
                                    title="Painel Admin"
                                >
                                    <Settings size={22} className="text-blue-400" />
                                </Link>
                            )}

                            <div className="flex flex-col items-end mr-2 hidden sm:flex">
                                <span className="text-[10px] uppercase font-bold text-blue-400 tracking-widest">Usuário</span>
                                <span className="text-xs font-medium truncate max-w-[120px]">{user?.email}</span>
                            </div>

                            <button
                                onClick={logout}
                                className="p-2 hover:bg-red-500/20 text-white hover:text-red-400 rounded-xl transition-all"
                                title="Sair"
                            >
                                <LogOut size={22} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-1">
                            <Link
                                to="/login"
                                className="flex items-center gap-2 p-2 px-3 hover:bg-blue-800 rounded-xl transition-colors text-sm font-bold"
                            >
                                <User size={18} />
                                <span className="hidden sm:inline">Login</span>
                            </Link>
                            <Link
                                to="/register"
                                className="flex items-center gap-2 p-2 px-3 bg-blue-400/10 hover:bg-blue-400 text-blue-400 hover:text-blue-900 rounded-xl transition-all text-sm font-bold"
                            >
                                <User size={18} />
                                <span className="hidden sm:inline">Criar conta</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}