import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import type { Note } from '../types/Note';
import { AxiosError } from 'axios';

interface LaravelValidationError {
    message: string;
    errors?: Record<string, string[]>;
}

interface ToastNotification {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
}

export const Dashboard = () => {
    const auth = useContext(AuthContext);
    
    // Estados principales
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [toasts, setToasts] = useState<ToastNotification[]>([]);
    
    // Vista actual: 'active' muestra notas normales, 'trash' muestra papelera
    const [viewMode, setViewMode] = useState<'active' | 'trash'>('active');

    // Estados del Modal de Notas
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [titleInput, setTitleInput] = useState<string>('');
    const [contentInput, setContentInput] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);

    // Estados de la Zona de Peligro (Baja de cuenta)
    const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState<boolean>(false);
    const [confirmPassword, setConfirmPassword] = useState<string>('');

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    };

    // Cargar dinámicamente dependiendo si estamos en modo papelera o modo normal
    const fetchNotes = async (mode: 'active' | 'trash' = 'active') => {
        try {
            setLoading(true);
            const url = mode === 'trash' ? '/notes?trash=true' : '/notes';
            const response = await api.get(url);
            setNotes(response.data);
        } catch (err) {
            showToast('Fallo crítico al sincronizar con la base de datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotes(viewMode);
    }, [viewMode]);

    const openModal = (note: Note | null = null) => {
        if (note) {
            setEditingNote(note);
            setTitleInput(note.title);
            setContentInput(note.content);
        } else {
            setEditingNote(null);
            setTitleInput('');
            setContentInput('');
        }
        setIsModalOpen(true);
    };

    const handleSaveNote = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editingNote) {
                const response = await api.put(`/notes/${editingNote.id}`, { title: titleInput, content: contentInput });
                setNotes((prev) => prev.map((n) => n.id === editingNote.id ? response.data : n));
                showToast('Nota actualizada correctamente', 'success');
            } else {
                const response = await api.post('/notes', { title: titleInput, content: contentInput });
                setNotes((prev) => [response.data, ...prev]);
                showToast('Nota creada con éxito', 'success');
            }
            setIsModalOpen(false);
        } catch (err) {
            const error = err as AxiosError<LaravelValidationError>;
            if (error.response?.status === 422) {
                Object.values(error.response.data.errors || {}).forEach((msgs) => msgs.forEach(m => showToast(m, 'error')));
            } else {
                showToast('Error de red al procesar la nota', 'error');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Cambiar prioridad (PATCH)
    const handleTogglePriority = async (id: number) => {
        try {
            const response = await api.patch(`/notes/${id}/toggle-priority`);
            setNotes((prev) => prev.map((n) => n.id === id ? response.data : n));
            showToast('Prioridad modificada', 'success');
        } catch {
            showToast('No se pudo cambiar la prioridad', 'error');
        }
    };

    // Soft Delete (Mover a la papelera)
    const handleSoftDelete = async (id: number) => {
        try {
            await api.delete(`/notes/${id}`);
            setNotes((prev) => prev.filter((n) => n.id !== id));
            showToast('Nota enviada a la papelera de reciclaje', 'info');
        } catch {
            showToast('Error al descartar la nota', 'error');
        }
    };

    // Restaurar Nota de la Papelera
    const handleRestore = async (id: number) => {
        try {
            await api.post(`/notes/${id}/restore`);
            setNotes((prev) => prev.filter((n) => n.id !== id));
            showToast('Nota restablecida al tablero principal', 'success');
        } catch {
            showToast('Imposible restaurar nota', 'error');
        }
    };

    // Hard Delete (Borrar definitivamente)
    const handleHardDelete = async (id: number) => {
        if (!confirm('🚨 ADVERTENCIA: Esta acción destruirá físicamente la nota de los respaldos del servidor. No se puede recuperar. ¿Proceder?')) return;
        try {
            await api.delete(`/notes/${id}/force-delete`);
            setNotes((prev) => prev.filter((n) => n.id !== id));
            showToast('Nota eliminada permanentemente', 'error');
        } catch {
            showToast('Error en la purga física', 'error');
        }
    };

    // Destrucción total de Cuenta de Usuario
    const handleDeleteAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!confirm('⚠️ ¿Estás absolutamente seguro de darte de baja? Perderás todo acceso al instante.')) return;
        
        try {
            await api.delete('/profile/destroy', { data: { password: confirmPassword } });
            showToast('Cuenta eliminada. Cerrando sesión...', 'info');
            setTimeout(() => {
                auth?.logout(); // Limpia localStorage y redirige al login
            }, 2000);
        } catch (err) {
            const error = err as AxiosError<LaravelValidationError>;
            if (error.response?.status === 422) {
                showToast(error.response.data.message || 'Contraseña de verificación inválida', 'error');
            } else {
                showToast('Error crítico de autorización', 'error');
            }
        }
    };

    // Segmentación de listas en memoria para evitar llamadas redundantes a la API
    const priorityNotes = notes.filter(n => n.is_priority);
    const standardNotes = notes.filter(n => !n.is_priority);

    return (
        <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Segoe UI, sans-serif', backgroundColor: '#0f172a', minHeight: '100vh', color: '#f8fafc' }}>
            
            {/* NOTIFICACIONES TOASTS */}
            <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {toasts.map((t) => (
                    <div key={t.id} style={{ padding: '12px 24px', borderRadius: '8px', color: '#fff', fontWeight: '600', fontSize: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', backgroundColor: t.type === 'success' ? '#10b981' : t.type === 'error' ? '#ef4444' : '#3b82f6' }}>
                        {t.message}
                    </div>
                ))}
            </div>

            {/* HEADER INTERACTIVO */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', borderBottom: '1px solid #334155', paddingBottom: '20px' }}>
                <div>
                    <h1 style={{ fontSize: '28px', fontWeight: '700', margin: 0, color: '#38bdf8' }}>KeckarNotes 🚀</h1>
                    <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                        <button onClick={() => setViewMode('active')} style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', backgroundColor: viewMode === 'active' ? '#38bdf8' : '#334155', color: viewMode === 'active' ? '#0f172a' : '#fff', cursor: 'pointer', fontWeight: '600' }}>📋 Tablero Activo</button>
                        <button onClick={() => setViewMode('trash')} style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', backgroundColor: viewMode === 'trash' ? '#f43f5e' : '#334155', color: '#fff', cursor: 'pointer', fontWeight: '600' }}>🗑️ Papelera ({viewMode === 'trash' ? notes.length : 'Ver'})</button>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                    {viewMode === 'active' && (
                        <button onClick={() => openModal()} style={{ backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>+ Nueva Nota</button>
                    )}
                    <button onClick={() => setIsDeleteAccountOpen(true)} style={{ backgroundColor: '#1e293b', color: '#ef4444', border: '1px solid #ef4444', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer' }}>Baja de Cuenta</button>
                </div>
            </div>

            {/* SECCIÓN DINÁMICA DE NOTAS */}
            {loading ? (
                <p>Sincronizando registros...</p>
            ) : viewMode === 'trash' ? (
                /* RENDER PAPELERA */
                <div>
                    <h2 style={{ color: '#f43f5e', fontSize: '20px', marginBottom: '20px' }}>Papelera de Reciclaje Lógica</h2>
                    {notes.length === 0 ? <p>Papelera vacía.</p> : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                            {notes.map(note => (
                                <div key={note.id} style={{ backgroundColor: '#1e293b', border: '1px solid #f43f5e', borderRadius: '12px', padding: '20px' }}>
                                    <h3>{note.title}</h3>
                                    <p style={{ color: '#94a3b8' }}>{note.content}</p>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                                        <button onClick={() => handleRestore(note.id)} style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>♻️ Restaurar</button>
                                        <button onClick={() => handleHardDelete(note.id)} style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>💥 Purgar</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                /* RENDER TABLERO PRINCIPAL (CON CRITERIO DE PRIORIDAD) */
                <div>
                    {/* 1. SECCIÓN DESTACADA (LOGOS AMARILLOS) */}
                    {priorityNotes.length > 0 && (
                        <div style={{ marginBottom: '40px', backgroundColor: '#1e293b', padding: '20px', borderRadius: '16px', border: '1px dashed #eab308' }}>
                            <h2 style={{ color: '#eab308', fontSize: '18px', marginTop: 0, marginBottom: '15px' }}>📌 NOTAS PRIORITARIAS (ALTO ACCESO)</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                                {priorityNotes.map(note => (
                                    <div key={note.id} style={{ backgroundColor: '#0f172a', border: '1px solid #eab308', borderRadius: '12px', padding: '16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <h4>{note.title}</h4>
                                            <span style={{ cursor: 'pointer' }} onClick={() => handleTogglePriority(note.id)}>⭐</span>
                                        </div>
                                        <p style={{ color: '#94a3b8', fontSize: '14px' }}>{note.content}</p>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '15px' }}>
                                            <button onClick={() => openModal(note)} style={{ background: '#334155', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>✏️</button>
                                            <button onClick={() => handleSoftDelete(note.id)} style={{ background: '#7c2d12', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>🗑️</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 2. NOTAS ESTÁNDAR */}
                    <h2 style={{ fontSize: '18px', color: '#94a3b8', marginBottom: '15px' }}>Notas Estándar</h2>
                    {standardNotes.length === 0 && priorityNotes.length === 0 ? <p>Tablero vacío.</p> : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                            {standardNotes.map(note => (
                                <div key={note.id} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <h3>{note.title}</h3>
                                        <span style={{ cursor: 'pointer', color: '#475569' }} onClick={() => handleTogglePriority(note.id)}>☆</span>
                                    </div>
                                    <p style={{ color: '#94a3b8' }}>{note.content}</p>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                                        <button onClick={() => openModal(note)} style={{ background: '#334155', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>✏️ Editar</button>
                                        <button onClick={() => handleSoftDelete(note.id)} style={{ background: '#7c2d12', color: '#fdba74', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>🗑️ Papelera</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* MODAL CREAR/EDITAR */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <form onSubmit={handleSaveNote} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '30px', borderRadius: '16px', width: '500px' }}>
                        <h2 style={{ color: '#38bdf8' }}>{editingNote ? 'Modificar Nota' : 'Crear Nueva Nota'}</h2>
                        <input type="text" value={titleInput} onChange={(e) => setTitleInput(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '15px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '6px', border: '1px solid #334155' }} placeholder="Título..." />
                        <textarea value={contentInput} onChange={(e) => setContentInput(e.target.value)} rows={5} style={{ width: '100%', padding: '10px', marginBottom: '15px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '6px', border: '1px solid #334155' }} placeholder="Contenido..." />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: '#94a3b8', border: 'none', cursor: 'pointer' }}>Cancelar</button>
                            <button type="submit" disabled={isSubmitting} style={{ backgroundColor: '#38bdf8', color: '#0f172a', padding: '10px 20px', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Guardar</button>
                        </div>
                    </form>
                </div>
            )}

            {/* MODAL CRÍTICO: BAJA DE CUENTA */}
            {isDeleteAccountOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(244, 63, 94, 0.2)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <form onSubmit={handleDeleteAccount} style={{ backgroundColor: '#1e293b', border: '2px solid #ef4444', padding: '30px', borderRadius: '16px', width: '450px' }}>
                        <h2 style={{ color: '#ef4444', marginTop: 0 }}>🚨 ZONA DE DESTRUCCIÓN CRÍTICA</h2>
                        <p style={{ fontSize: '14px', color: '#cbd5e1' }}>Esta acción es irreversible. Se eliminará tu perfil corporativo y se purgarán todas tus notas en cascada.</p>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#f43f5e' }}>Introduce tu contraseña actual para confirmar:</label>
                            <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '6px', border: '1px solid #ef4444' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button type="button" onClick={() => { setIsDeleteAccountOpen(false); setConfirmPassword(''); }} style={{ background: 'transparent', color: '#94a3b8', border: 'none', cursor: 'pointer' }}>Abortar</button>
                            <button type="submit" style={{ backgroundColor: '#ef4444', color: '#fff', padding: '10px 20px', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Confirmar Destrucción</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};