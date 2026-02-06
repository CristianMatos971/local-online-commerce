import { Link } from "react-router-dom";
import { ShoppingCart, User, Store } from "lucide-react";
import { useCart } from "../../context/CartContext";

export function Navbar() {
    const { cartTotalItems } = useCart();

    return (
        <header className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 py-4 md:py-5 flex items-center justify-between">

                {/* Adjusted to be bigger in mobile */}
                <Link to="/" className="flex items-center gap-2 group">
                    <Store className="text-blue-400 group-hover:scale-110 transition" size={28} />
                    <h1 className="text-xl md:text-2xl font-black tracking-tighter">
                        Local<span className="text-blue-400">Commerce</span>
                    </h1>
                </Link>

                {/* Navbar Actions */}
                <div className="flex items-center gap-2 md:gap-6">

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

                    {/* Login/Register - While the application has no real authentication, this points to /admin */}
                    <Link
                        to="/admin"
                        className="flex items-center gap-2 p-2 hover:bg-blue-800 rounded-xl transition-colors text-sm font-medium border border-transparent hover:border-blue-700/50"
                    >
                        <User size={22} />
                        <span className="hidden md:inline">Login / Registro</span>
                    </Link>
                </div>
            </div>
        </header>
    );
}