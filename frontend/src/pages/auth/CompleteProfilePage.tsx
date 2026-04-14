import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { apiRequest } from "../../services/api";
import { MapPin, Phone, User as UserIcon, Home, ArrowRight, Mail } from "lucide-react";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/layout/Footer";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export function CompleteProfilePage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, isAuthenticated, updateUser, loading: authLoading } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const redirectPath = new URLSearchParams(location.search).get("redirect") || "/";

    // Form state including email
    const [formData, setFormData] = useState({
        email: "",
        fullName: "",
        cpf: "",
        phone: "",
        cep: "",
        address: "",
        number: "",
        city: "",
        state: "",
        neighborhood: "",
        complement: ""
    });

    // Initial load logic - Pre-fill depends on authentication status or localStorage for guests
    useEffect(() => {
        if (!authLoading) {
            if (isAuthenticated && user) {
                setFormData({
                    email: user.email || "",
                    fullName: user.fullName || "",
                    cpf: user.cpf || "",
                    phone: user.phone || "",
                    cep: user.cep || "",
                    address: user.address || "",
                    number: user.number || "",
                    city: user.city || "",
                    state: user.state || "",
                    neighborhood: user.neighborhood || "",
                    complement: user.complement || ""
                });
            } else {
                const savedData = localStorage.getItem('@LocalCommerce:user');
                if (savedData) {
                    const parsed = JSON.parse(savedData);
                    setFormData(prev => ({ ...prev, ...parsed }));
                }
            }
        }
    }, [isAuthenticated, user, navigate, authLoading]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        // Logic to allow only numbers in the CEP field
        if (name === "cep") {
            const onlyNumbers = value.replace(/\D/g, "");
            setFormData(prev => ({ ...prev, [name]: onlyNumbers }));
            return;
        }

        if (name === "cpf") {
            const onlyNumbers = value.replace(/\D/g, "").slice(0, 11);
            setFormData(prev => ({ ...prev, [name]: onlyNumbers }));
            return;
        }

        if (name === "phone") {
            const onlyNumbers = value.replace(/\D/g, "").slice(0, 11);
            setFormData(prev => ({ ...prev, [name]: onlyNumbers }));
            return;
        }

        if (name === "state") {
            setFormData(prev => ({ ...prev, [name]: value.substring(0, 2).toUpperCase() }));
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (formData.cep.length !== 8) {
            return toast.error("O CEP deve ter exatamente 8 dígitos.");
        }
        if (formData.phone.length < 10) {
            return toast.error("O telefone deve ter pelo menos 10 dígitos.");
        }
        if (formData.state.length !== 2) {
            return toast.error("O estado deve ter 2 siglas (ex: SP).");
        }

        if (formData.cpf.length !== 11) {
            return toast.error("O CPF deve ter exatamente 11 dígitos.");
        }

        setIsLoading(true);

        try {

            const { email, ...cleanData } = formData;

            if (isAuthenticated) {
                // Logged User - Synchronize with Backend
                await apiRequest("/auth/complete-profile", {
                    method: "PATCH",
                    body: JSON.stringify(cleanData),
                });
                updateUser(formData); // Updates global state and localStorage
            } else {
                // Visitor - Only persist locally for Checkout to read
                const guestData = { ...formData, role: 'USER', isComplete: true };
                localStorage.setItem('@LocalCommerce:user', JSON.stringify(guestData));
            }

            toast.success("Informações salvas com sucesso!");
            navigate(redirectPath);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Erro salvando informações.";
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex flex-col min-h-screen bg-zinc-200">
            <Navbar />

            <main className="flex-grow flex items-center justify-center px-4 py-12">
                <div className="max-w-2xl w-full bg-zinc-300/50 rounded-2xl shadow-2xl p-8 border border-zinc-300">
                    <div className="text-center mb-8">
                        <div className="bg-indigo-600/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-200">
                            <MapPin className="text-indigo-600" size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-zinc-800">Informações para a entrega</h2>
                        <p className="text-zinc-500 text-sm">
                            {isAuthenticated
                                ? "Atualize seu endereço e dados essenciais para a entrega."
                                : "Preencha os detalhes abaixo para finalizar seu pedido."}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email Field: Locked if logged in, editable if visitor */}
                        <div>
                            <label className="block text-sm font-semibold text-zinc-700 mb-2">Email para contato *</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                                <input
                                    name="email"
                                    required
                                    type="email"
                                    disabled={isAuthenticated}
                                    placeholder="meuemail@email.com"
                                    className={`input-field pl-10 ${isAuthenticated ? 'bg-zinc-300/50 cursor-not-allowed opacity-70' : ''}`}
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Nome Completo *</label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                                    <input
                                        name="fullName"
                                        required
                                        minLength={3}
                                        maxLength={100}
                                        placeholder="Ex: Paulo Henrique"
                                        className="input-field pl-10"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                    />                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">CPF (Apenas números) *</label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                                    <input
                                        name="cpf"
                                        required
                                        pattern="\d{11}"
                                        title="O CPF deve conter 11 dígitos"
                                        placeholder="Ex: 12345678901"
                                        className="input-field pl-10"
                                        value={formData.cpf}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Telefone *</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                                    <input
                                        name="phone"
                                        required
                                        type="tel"
                                        pattern="\d{10,11}"
                                        title="Telefone deve ter 10 ou 11 dígitos (apenas números)"
                                        placeholder="119XXXXXXXX"
                                        className="input-field pl-10"
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Cep (Somente números) *</label>
                                <input
                                    name="cep"
                                    required
                                    type="text"
                                    maxLength={8}
                                    pattern="\d{8}"
                                    title="O CEP deve conter 8 dígitos"
                                    placeholder="79792092"
                                    className="input-field"
                                    value={formData.cep}
                                    onChange={handleChange}
                                />                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Endereço *</label>
                                <div className="relative">
                                    <Home className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                                    <input name="address" required placeholder="Rua do João, Avenida Maria..." className="input-field pl-10" value={formData.address} onChange={handleChange} />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Número *</label>
                                <input name="number" required placeholder="123" className="input-field" value={formData.number} onChange={handleChange} />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Bairro</label>
                                <input name="neighborhood" placeholder="Jardim Santo Antônio" className="input-field" value={formData.neighborhood} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Estado *</label>
                                <input name="state" required maxLength={2} placeholder="SP" className="input-field uppercase" value={formData.state} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Cidade *</label>
                                <input name="city" required placeholder="Deodápolis" className="input-field" value={formData.city} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-zinc-700 mb-2">Complemento</label>
                                <input name="complement" placeholder="Casa, Ao lado da mercearia..." className="input-field" value={formData.complement} onChange={handleChange} />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition duration-200 disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {isLoading ? "Processing..." : redirectPath.includes('checkout') ? "Seguir para o Pagamento" : "Salvar perfil"}
                            {!isLoading && <ArrowRight size={20} />}
                        </button>
                    </form>
                </div>
            </main>
            <Footer />
            <style>{`
                .input-field {
                    width: 100%;
                    padding: 0.5rem 0.75rem;
                    background-color: rgba(212, 212, 216, 0.6);
                    border: 1px solid #a1a1aa;
                    border-radius: 0.5rem;
                    outline: none;
                    transition: all 0.2s;
                    color: #3f3f46;
                }
                .input-field:focus {
                    border-color: #a1a1aa;
                    background-color: #f4f4f5;
                }
                /* Ensures icons don't overlap text when pl-10 is used */
                .relative .input-field.pl-10 {
                    padding-left: 2.75rem;
                }
            `}</style>
        </div>
    );
}