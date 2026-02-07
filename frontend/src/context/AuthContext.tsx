import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { apiRequest } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

interface User {
    email: string;
    role: 'ADMIN' | 'USER';
}

interface AuthContextData {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const token = localStorage.getItem('@LocalCommerce:token');
        const storagedUser = localStorage.getItem('@LocalCommerce:user');

        if (token && storagedUser) {
            setUser(JSON.parse(storagedUser));
        }
        setLoading(false);

        // Checking expired session
        const searchParams = new URLSearchParams(location.search);
        if (searchParams.get('expired') === 'true') {
            toast.error('Sua sessão expirou. Por favor, entre novamente.', {
                id: 'session-expired',
            });

            navigate(location.pathname, { replace: true });
        }
    }, [location, navigate]);

    useEffect(() => {
        const token = localStorage.getItem('@LocalCommerce:token');
        const storagedUser = localStorage.getItem('@LocalCommerce:user');

        if (token && storagedUser) {
            setUser(JSON.parse(storagedUser));
        }
        setLoading(false);
    }, []);

    const register = async (email: string, password: string) => {
        try {
            await apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            toast.success("Conta criada! Agora você já pode entrar.");
            setTimeout(() => navigate('/login'), 2000);
        } catch (error: any) {
            toast.error(error.message || 'Erro ao criar conta. Tente outro e-mail.');
            throw error;
        }
    };

    const login = async (email: string, password: string) => {
        try {
            // Call to enpoint auth/login to get token and user role
            const response = await apiRequest<{ token: string, role: 'ADMIN' | 'USER' }>(
                '/auth/login',
                {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                }
            );

            const { token, role } = response;
            const userData: User = { email, role };

            localStorage.setItem('@LocalCommerce:token', token);
            localStorage.setItem('@LocalCommerce:user', JSON.stringify(userData));

            setUser(userData);
            toast.success('Você logou na sua conta com Sucesso!');
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || 'Failed to autenticate. Please check your credentials and try again.');
        }
    };

    const logout = () => {
        localStorage.removeItem('@LocalCommerce:token');
        localStorage.removeItem('@LocalCommerce:user');
        setUser(null);
        navigate('/login');
        toast.success('Você saiu da sua conta com sucesso!');
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);