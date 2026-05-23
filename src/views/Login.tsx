import { useState, useContext, FormEvent } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export const Login = () => {
    const auth = useContext(AuthContext);
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await auth?.login(email, password);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al iniciar sesión');
        }
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            background: 'linear-gradient(135deg, #0f0c1b 0%, #05050a 100%)', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            fontFamily: '"Segoe UI", Roboto, sans-serif',
            padding: '20px',
            boxSizing: 'border-box'
        }}>
            <div style={{ 
                background: 'rgba(23, 20, 38, 0.65)', 
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                padding: '40px', 
                borderRadius: '16px', 
                border: '1px solid rgba(0, 242, 254, 0.15)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5), 0 0 50px rgba(107, 33, 168, 0.15)', 
                width: '100%', 
                maxWidth: '420px', 
                boxSizing: 'border-box' 
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ 
                        background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)', 
                        color: '#0f0c1b', 
                        width: '45px', 
                        height: '45px', 
                        borderRadius: '12px', 
                        display: 'inline-flex', 
                        justifyContent: 'center', 
                        alignItems: 'center', 
                        fontWeight: '900', 
                        fontSize: '22px',
                        marginBottom: '15px',
                        boxShadow: '0 0 20px rgba(0, 242, 254, 0.4)'
                    }}>
                        K
                    </div>
                    <h2 style={{ margin: 0, color: '#ffffff', fontSize: '26px', fontWeight: 700, letterSpacing: '-0.5px' }}>
                        Bienvenido de vuelta
                    </h2>
                    <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
                        Ingresa a tu bóveda privada de KeckarNotes
                    </p>
                </div>

                {error && (
                    <div style={{ 
                        background: 'rgba(239, 68, 68, 0.1)', 
                        color: '#f87171', 
                        padding: '12px 16px', 
                        borderRadius: '8px', 
                        marginBottom: '20px', 
                        fontSize: '14px', 
                        fontWeight: '500',
                        border: '1px solid rgba(239, 68, 68, 0.2)' 
                    }}>
                        ⚠️ {error}
                    </div>
                )}
                
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                            Correo Electrónico
                        </label>
                        <input 
                            type="email" 
                            value={email} 
                            onChange={e => setEmail(e.target.value)} 
                            placeholder="tu@correo.com"
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 16px', 
                                background: 'rgba(15, 12, 27, 0.8)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px', 
                                boxSizing: 'border-box',
                                fontSize: '15px',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }} 
                            onFocus={(e) => e.target.style.borderColor = '#00f2fe'}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                        />
                    </div>
                    <div style={{ marginBottom: '25px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                            Contraseña
                        </label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            placeholder="••••••••"
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 16px', 
                                background: 'rgba(15, 12, 27, 0.8)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px', 
                                boxSizing: 'border-box',
                                fontSize: '15px',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }} 
                            onFocus={(e) => e.target.style.borderColor = '#00f2fe'}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        style={{ 
                            width: '100%', 
                            padding: '14px', 
                            background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '8px', 
                            cursor: 'pointer', 
                            fontWeight: '700', 
                            fontSize: '16px',
                            boxShadow: '0 4px 20px rgba(168, 85, 247, 0.3)',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.opacity = '0.95'}
                        onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                    >
                        Ingresar de forma segura
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px', color: '#94a3b8' }}>
                    ¿No tienes una cuenta? <Link to="/register" style={{ color: '#00f2fe', textDecoration: 'none', fontWeight: '600' }}>Regístrate aquí</Link>
                </p>
            </div>
        </div>
    );
};