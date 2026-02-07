import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { apiRequest } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

interface User {
    email: string;
    role: 'ADMIN' | 'USER';
    isComplete: boolean;

    //Complete profile fields
    fullName?: string;
    phone?: string;
    cep?: string;
    address?: string;
    city?: string;
    state?: string;
    number?: string;
    neighborhood?: string;
    complement?: string;
}

interface AuthContextData {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    updateUser: (data: Partial<User>) => void;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();

    // Sincronização inicial e checagem de expiração
    useEffect(() => {
        const token = localStorage.getItem('@LocalCommerce:token');
        const storagedUser = localStorage.getItem('@LocalCommerce:user');

        if (token && storagedUser) {
            setUser(JSON.parse(storagedUser));
        }
        setLoading(false);

        const searchParams = new URLSearchParams(location.search);
        if (searchParams.get('expired') === 'true') {
            toast.error('Sua sessão expirou. Por favor, entre novamente.', { id: 'session-expired' });
            navigate(location.pathname, { replace: true });
        }
    }, [location, navigate]);

    // Updating local user after patching complete-profile
    const updateUser = (data: Partial<User>) => {
        if (user) {
            const updatedUser = { ...user, ...data, isComplete: true };
            localStorage.setItem('@LocalCommerce:user', JSON.stringify(updatedUser));
            setUser(updatedUser);
        }
    };

    const register = async (email: string, password: string) => {
        try {
            const response = await apiRequest<{ token: string, role: 'ADMIN' | 'USER', profileComplete: boolean }>(
                '/auth/register',
                {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                }
            );

            const userData: User = {
                email,
                role: response.role,
                isComplete: response.profileComplete
            };

            localStorage.setItem('@LocalCommerce:token', response.token);
            localStorage.setItem('@LocalCommerce:user', JSON.stringify(userData));
            setUser(userData);

            toast.success("Conta criada! Agora, complete seu perfil.");
            navigate('/complete-profile');
        } catch (error: any) {
            toast.error(error.message || 'Erro ao criar conta.');
            throw error;
        }
    };

    const login = async (email: string, password: string) => {
        try {
            const response = await apiRequest<{ token: string, role: 'ADMIN' | 'USER', profileComplete: boolean }>(
                '/auth/login',
                {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                }
            );

            const userData: User = {
                email,
                role: response.role,
                isComplete: response.profileComplete
            };

            localStorage.setItem('@LocalCommerce:token', response.token);
            localStorage.setItem('@LocalCommerce:user', JSON.stringify(userData));
            setUser(userData);

            toast.success('Login realizado com sucesso!');
            navigate('/');
        } catch (error: any) {
            toast.error(error.message || 'Erro na autenticação.');
        }
    };

    const logout = () => {
        localStorage.removeItem('@LocalCommerce:token');
        localStorage.removeItem('@LocalCommerce:user');
        setUser(null);
        navigate('/login');
        toast.success('Você saiu da conta.');
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, loading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);