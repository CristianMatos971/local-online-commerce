import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { apiRequest } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { ApiUser, AuthUser, LoginResponse } from '../types/auth';

const toAuthUser = (user: ApiUser): AuthUser => ({
    id: user.id,
    email: user.email,
    role: user.role,
    cpf: user.cpf,
    fullName: user.fullName,
    phone: user.phone,
    cep: user.cep,
    address: user.address,
    city: user.city,
    state: user.state,
    number: user.number,
    neighborhood: user.neighborhood,
    complement: user.complement,
    isComplete: user.profileComplete,
});

const normalizeStoredUser = (stored: unknown): AuthUser | null => {
    if (!stored || typeof stored !== 'object') return null;
    const raw = stored as Record<string, unknown>;

    if (typeof raw.profileComplete === 'boolean') {
        const role = raw.role === 'ADMIN' ? 'ADMIN' : 'USER';
        const apiUser: ApiUser = {
            id: String(raw.id || ''),
            email: String(raw.email || ''),
            role,
            profileComplete: raw.profileComplete,
            cpf: typeof raw.cpf === 'string' ? raw.cpf : undefined,
            fullName: typeof raw.fullName === 'string' ? raw.fullName : undefined,
            phone: typeof raw.phone === 'string' ? raw.phone : undefined,
            cep: typeof raw.cep === 'string' ? raw.cep : undefined,
            address: typeof raw.address === 'string' ? raw.address : undefined,
            number: typeof raw.number === 'string' ? raw.number : undefined,
            neighborhood: typeof raw.neighborhood === 'string' ? raw.neighborhood : undefined,
            city: typeof raw.city === 'string' ? raw.city : undefined,
            state: typeof raw.state === 'string' ? raw.state : undefined,
            complement: typeof raw.complement === 'string' ? raw.complement : undefined,
        };
        return toAuthUser(apiUser);
    }

    if (typeof raw.isComplete === 'boolean') {
        return raw as AuthUser;
    }

    return null;
};
interface AuthContextData {
    user: AuthUser | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    updateUser: (data: Partial<AuthUser>) => void;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {

    const [user, setUser] = useState<AuthUser | null>(() => {
        const storagedUser = localStorage.getItem('@LocalCommerce:user');
        if (!storagedUser) return null;
        try {
            return normalizeStoredUser(JSON.parse(storagedUser));
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();
    const location = useLocation();

    const logout = useCallback(() => {
        localStorage.removeItem('@LocalCommerce:token');
        localStorage.removeItem('@LocalCommerce:user');
        setUser(null);
        if (!location.pathname.includes('/login')) {
            navigate('/login');
        }
    }, [navigate, location.pathname]);

    useEffect(() => {
        const validateSession = async () => {
            const token = localStorage.getItem('@LocalCommerce:token');

            if (token) {
                try {
                    const freshUser = await apiRequest<ApiUser>('/auth/me');
                    const mappedUser = toAuthUser(freshUser);
                    setUser(mappedUser);
                    localStorage.setItem('@LocalCommerce:user', JSON.stringify(mappedUser));
                } catch {
                    logout();
                }
            }
            setLoading(false);
        };

        validateSession();
    }, []);

    useEffect(() => {
        const handleAuthLogout = () => {
            logout();
            toast.error('Sua sessão expirou. Por favor, entre novamente.', { id: 'session-expired' });
        };

        window.addEventListener('auth-logout', handleAuthLogout);
        return () => window.removeEventListener('auth-logout', handleAuthLogout);
    }, [logout]);

    const login = async (email: string, password: string) => {
        try {
            const response = await apiRequest<LoginResponse>(
                '/auth/login',
                {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                }
            );

            const userData = toAuthUser(response.user);

            localStorage.setItem('@LocalCommerce:token', response.token);
            localStorage.setItem('@LocalCommerce:user', JSON.stringify(userData));
            setUser(userData);

            toast.success('Bem-vindo de volta!');
            navigate('/');
        } catch {
            throw new Error("E-mail ou senha incorretos.");
        }
    };

    const register = async (email: string, password: string) => {
        try {
            const response = await apiRequest<LoginResponse>(
                '/auth/register',
                {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                }
            );

            const userData = toAuthUser(response.user);

            localStorage.setItem('@LocalCommerce:token', response.token);
            localStorage.setItem('@LocalCommerce:user', JSON.stringify(userData));
            setUser(userData);

            toast.success("Conta criada! Complete seu perfil para continuar.");
            navigate('/complete-profile');
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Tente novamente.';
            toast.error("Erro ao registrar: " + message);
            throw error;
        }
    };

    const updateUser = (data: Partial<AuthUser>) => {
        if (user) {
            const updatedUser = { ...user, ...data, isComplete: true };
            localStorage.setItem('@LocalCommerce:user', JSON.stringify(updatedUser));
            setUser(updatedUser);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, loading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);