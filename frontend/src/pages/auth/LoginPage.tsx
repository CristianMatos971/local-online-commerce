import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LogIn, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/layout/Footer";
import toast from "react-hot-toast";

export function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsLoading(true);
        try {
            await login(email, password);
        } catch (error: any) {
            toast.error("Credenciais inválidas");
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
                        <div className="bg-indigo-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/40">
                            <LogIn className="text-white" size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-zinc-800">Bem-vindo de volta</h2>
                        <p className="text-zinc-500 text-sm">Acesse sua conta para continuar</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-zinc-700 mb-2">E-mail</label>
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
                            <label className="block text-sm font-semibold text-zinc-700 mb-2">Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 text-zinc-400" size={20} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full pl-10 pr-12 py-2 bg-zinc-300/60 border border-zinc-400 rounded-lg focus:bg-zinc-100 focus:ring-2 focus:ring-indigo-500 outline-none transition text-zinc-800"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-zinc-400 hover:text-indigo-500 transition"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-lg shadow-xl transition duration-200 disabled:opacity-50 flex justify-center items-center"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : "Entrar na conta"}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-zinc-300 text-center">
                        <p className="text-sm text-zinc-500">
                            Ainda não tem conta?{" "}
                            <Link to="/register" className="text-indigo-500 font-bold hover:underline">
                                Criar conta agora
                            </Link>
                        </p>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}