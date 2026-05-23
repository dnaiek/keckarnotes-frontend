import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const ProtectedRoute = () => {
    const auth = useContext(AuthContext);

    // Si el useEffect de AuthContext aún está verificando si hay un token viejo, mostramos una pantalla de carga
    if (auth?.loading) {
        return <div className="loading-screen">Cargando KeckarNotes...</div>;
    }

    // Si no hay token, lo rebotamos al login
    if (!auth?.token) {
        return <Navigate to="/login" replace />;
    }

    // Si hay token, <Outlet /> le da luz verde para que renderice la vista interna (ej: el Dashboard)
    return <Outlet />;
};