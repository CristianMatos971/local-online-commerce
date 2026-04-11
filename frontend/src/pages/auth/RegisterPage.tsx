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
        <div className="flex flex-col min-h-screen bg-zinc-200">
            <Navbar />
            <main className="flex-grow flex items-center justify-center px-4 py-12">
                <div className="max-w-md w-full bg-zinc-300/50 rounded-2xl shadow-2xl p-8 border border-zinc-300">
                    <div className="text-center mb-8">
                        <div className="bg-indigo-600/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-200">
                            <UserPlus className="text-indigo-600" size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-zinc-800">Comece agora</h2>
                        <p className="text-zinc-500 text-sm">Sua Compra ideal está a um passo</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-zinc-700 mb-2">E-mail Profissional</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 text-zinc-400" size={20} />
                                <input
                                    type="email"
                                    required
                                    className="w-full pl-10 pr-4 py-2 bg-zinc-300/60 border border-zinc-400 rounded-lg focus:bg-zinc-100 focus:ring-2 focus:ring-indigo-500 outline-none transition text-zinc-800"
                                    placeholder="seu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-zinc-700 mb-2">Crie uma Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 text-zinc-400" size={20} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    minLength={6}
                                    className="w-full pl-10 pr-12 py-2 bg-zinc-300/60 border border-zinc-400 rounded-lg focus:bg-zinc-100 focus:ring-2 focus:ring-indigo-500 outline-none transition text-zinc-800"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-zinc-400 hover:text-indigo-600 transition"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-xl shadow-indigo-600/20 transition duration-200 disabled:opacity-50 flex justify-center items-center"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : "Registrar agora"}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-zinc-300 text-center">
                        <p className="text-sm text-zinc-500">
                            Já possui conta?{" "}
                            <Link to="/login" className="text-indigo-600 font-bold hover:underline">
                                Ir para Login
                            </Link>
                        </p>
                        <Link to="/" className="inline-flex items-center gap-2 text-xs text-zinc-400 mt-6 hover:text-zinc-500 transition group">
                            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Voltar para a loja
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}