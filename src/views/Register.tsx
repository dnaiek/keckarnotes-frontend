import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export const Register = () => {
    const auth = useContext(AuthContext);
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password !== passwordConfirmation) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await api.post('/register', {
                name,
                email,
                password,
                password_confirmation: passwordConfirmation
            });

            const { access_token, user } = response.data;
            
            if (auth?.loginWithToken) {
                auth.loginWithToken(access_token, user);
            }

            navigate('/dashboard');
        } catch (err: any) {
            console.error(err);
            if (err.response && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError("Hubo un error en el registro. Inténtalo de nuevo.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '100vh', 
            background: 'linear-gradient(135deg, #0f0c1b 0%, #05050a 100%)', 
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
                maxWidth: '440px', 
                boxSizing: 'border-box' 
            }}>
                <h2 style={{ marginTop: 0, textAlign: 'center', color: '#ffffff', fontSize: '26px', fontWeight: 700, letterSpacing: '-0.5px' }}>
                    Crear Cuenta Premium
                </h2>
                <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginBottom: '30px' }}>
                    Únete a KeckarNotes y protege tus escritos con cifrado
                </p>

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

                <form onSubmit={handleRegister}>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1', letterSpacing: '0.5px' }}>Nombre Completo</label>
                        <input 
                            type="text" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)} 
                            placeholder="Daniel" 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 14px', 
                                background: 'rgba(15, 12, 27, 0.8)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px', 
                                boxSizing: 'border-box',
                                fontSize: '14px',
                                outline: 'none'
                            }} 
                            disabled={isSubmitting} 
                        />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1', letterSpacing: '0.5px' }}>Correo Electrónico</label>
                        <input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            placeholder="daniel@ejemplo.com" 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 14px', 
                                background: 'rgba(15, 12, 27, 0.8)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px', 
                                boxSizing: 'border-box',
                                fontSize: '14px',
                                outline: 'none'
                            }} 
                            disabled={isSubmitting} 
                        />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1', letterSpacing: '0.5px' }}>Contraseña</label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            placeholder="Mínimo 6 caracteres" 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 14px', 
                                background: 'rgba(15, 12, 27, 0.8)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px', 
                                boxSizing: 'border-box',
                                fontSize: '14px',
                                outline: 'none'
                            }} 
                            disabled={isSubmitting} 
                        />
                    </div>

                    <div style={{ marginBottom: '28px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#cbd5e1', letterSpacing: '0.5px' }}>Confirmar Contraseña</label>
                        <input 
                            type="password" 
                            value={passwordConfirmation} 
                            onChange={(e) => setPasswordConfirmation(e.target.value)} 
                            placeholder="Repite tu contraseña" 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 14px', 
                                background: 'rgba(15, 12, 27, 0.8)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px', 
                                boxSizing: 'border-box',
                                fontSize: '14px',
                                outline: 'none'
                            }} 
                            disabled={isSubmitting} 
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting} 
                        style={{ 
                            width: '100%', 
                            padding: '14px', 
                            background: isSubmitting ? '#4b5563' : 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '8px', 
                            fontWeight: '700', 
                            fontSize: '16px', 
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                            boxShadow: '0 4px 20px rgba(168, 85, 247, 0.3)',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {isSubmitting ? 'Generando llaves...' : 'Registrarse ahora'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px', color: '#94a3b8' }}>
                    ¿Ya tienes una cuenta? <Link to="/login" style={{ color: '#00f2fe', textDecoration: 'none', fontWeight: '600' }}>Inicia Sesión</Link>
                </p>
            </div>
        </div>
    );
};