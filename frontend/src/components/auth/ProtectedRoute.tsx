import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
    roleRequired?: 'ADMIN' | 'USER';
}

export function ProtectedRoute({ roleRequired }: ProtectedRouteProps) {
    const { user, isAuthenticated, loading } = useAuth();

    if (loading) return null;

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (roleRequired && user?.role !== roleRequired) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}