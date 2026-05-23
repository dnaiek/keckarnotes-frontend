import { createContext, useState, useEffect, ReactNode } from 'react';
import api from '../api/axios';

interface AuthContextType {
    user: any;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    loginWithToken: (token: string, userData: any) => void; // 🚀 NUEVO: Para el registro automático
    logout: () => Promise<void>;
    loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<any>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'));
    const [loading, setLoading] = useState<boolean>(true);

    // Verificar token al cargar la app
    useEffect(() => {
        const checkUser = async () => {
            if (token) {
                try {
                    const response = await api.get('/user');
                    setUser(response.data);
                } catch (error) {
                    localStorage.removeItem('auth_token');
                    setToken(null);
                    setUser(null);
                }
            }
            setLoading(false);
        };
        checkUser();
    }, [token]);

    // Iniciar sesión tradicional (Login manual)
    const login = async (email: string, password: string) => {
        const response = await api.post('/login', { email, password });
        const { access_token, user: userData } = response.data;
        
        localStorage.setItem('auth_token', access_token);
        setToken(access_token);
        setUser(userData);
    };

    // 🚀 NUEVO: Iniciar sesión directo con el token que devuelve el Registro
    const loginWithToken = (newToken: string, userData: any) => {
        localStorage.setItem('auth_token', newToken);
        setToken(newToken);
        setUser(userData);
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } catch (error) {
            console.error("Error al cerrar sesión en el servidor");
        } finally {
            localStorage.removeItem('auth_token');
            setToken(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, login, loginWithToken, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};