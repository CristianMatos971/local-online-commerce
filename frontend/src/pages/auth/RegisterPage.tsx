import { useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, Mail, Lock, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/layout/Footer";
import { useAuth } from "../../context/AuthContext";

export function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { register } = useAuth();

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault();
        setIsLoading(true);

        try {
            await register(email, password);
        } catch (error) {
            console.error("Erro ao registrar:", error);
        } finally {
            setIsLoading(false);
        }
    }
    return (
        <div className="flex flex-col min-h-screen bg-slate-200">
            <Navbar />
            <main className="flex-grow flex items-center justify-center px-4 py-12">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border border-slate-300">
                    <div className="text-center mb-8">
                        <div className="bg-blue-600/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-200">
                            <UserPlus className="text-blue-600" size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Comece agora</h2>
                        <p className="text-slate-500 text-sm">Sua Compra ideal está a um passo</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">E-mail Profissional</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 text-slate-400" size={20} />
                                <input
                                    type="email"
                                    required
                                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none transition text-slate-900"
                                    placeholder="seu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Crie uma Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    minLength={6}
                                    className="w-full pl-10 pr-12 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none transition text-slate-900"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-slate-400 hover:text-blue-600 transition"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-xl shadow-blue-600/20 transition duration-200 disabled:opacity-50 flex justify-center items-center"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : "Registrar agora"}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                        <p className="text-sm text-slate-600">
                            Já possui conta?{" "}
                            <Link to="/login" className="text-blue-600 font-bold hover:underline">
                                Ir para Login
                            </Link>
                        </p>
                        <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-400 mt-6 hover:text-slate-600 transition group">
                            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Voltar para a loja
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}