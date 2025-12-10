import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import axios from 'axios';
import './Perfil.css';

const Perfil = () => {
    const { usuario: user, actualizarUsuario } = useAuth();
    const [loading, setLoading] = useState(false);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
    const [previsualizacion, setPrevisualizacion] = useState(null);
    
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        telefono: '',
        direccion: '',
        ciudad: '',
        comuna: '',
        nombre_institucion: '',
        descripcion: '',
        foto_perfil: null
    });

    useEffect(() => {
        if (user) {
            setFormData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || '',
                telefono: user.telefono || '',
                direccion: user.direccion || '',
                ciudad: user.ciudad || '',
                comuna: user.comuna || '',
                nombre_institucion: user.nombre_institucion || '',
                descripcion: user.descripcion || '',
                foto_perfil: null
            });
            
            // Establecer previsualización de foto existente
            if (user.foto_perfil) {
                const timestamp = new Date().getTime();
                const fotoUrl = user.foto_perfil.startsWith('http') 
                    ? `${user.foto_perfil}?t=${timestamp}`
                    : `http://127.0.0.1:8000${user.foto_perfil}?t=${timestamp}`;
                setPrevisualizacion(fotoUrl);
            } else {
                setPrevisualizacion(null);
            }
        }
    }, [user, user?.foto_perfil]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({
                ...formData,
                foto_perfil: file
            });
            
            // Crear previsualización
            const reader = new FileReader();
            reader.onloadend = () => {
                setPrevisualizacion(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMensaje({ tipo: '', texto: '' });

        try {
            const token = localStorage.getItem('token');
            
            // Crear FormData para enviar archivos
            const data = new FormData();
            
            // Agregar campos de texto
            Object.keys(formData).forEach(key => {
                if (key !== 'foto_perfil' && formData[key]) {
                    data.append(key, formData[key]);
                }
            });
            
            // Agregar foto si existe
            if (formData.foto_perfil instanceof File) {
                data.append('foto_perfil', formData.foto_perfil);
            }

            const response = await axios.put(
                'http://127.0.0.1:8000/api/usuarios/perfil/actualizar/',
                data,
                {
                    headers: {
                        'Authorization': `Token ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            console.log('Respuesta del servidor:', response.data);

            setMensaje({ 
                tipo: 'success', 
                texto: response.data.mensaje || 'Perfil actualizado correctamente' 
            });

            // Actualizar contexto con nueva información
            if (response.data.usuario) {
                actualizarUsuario(response.data.usuario);
                
                if (response.data.usuario.foto_perfil) {
                    const timestamp = new Date().getTime();
                    const fotoUrl = response.data.usuario.foto_perfil.startsWith('http') 
                        ? `${response.data.usuario.foto_perfil}?t=${timestamp}`
                        : `http://127.0.0.1:8000${response.data.usuario.foto_perfil}?t=${timestamp}`;
                    setPrevisualizacion(fotoUrl);
                }
            }

            // Limpiar el input de archivo
            setFormData(prev => ({
                ...prev,
                foto_perfil: null
            }));

            // Limpiar mensaje después de 3 segundos
            setTimeout(() => {
                setMensaje({ tipo: '', texto: '' });
            }, 3000);

        } catch (error) {
            console.error('Error al actualizar perfil:', error);
            setMensaje({ 
                tipo: 'error', 
                texto: error.response?.data?.error || 'Error al actualizar el perfil' 
            });
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="perfil-container">
                <p>Cargando información del usuario...</p>
            </div>
        );
    }

    return (
        <div className="perfil-container">
            <div className="perfil-header">
                <h1>👤 {user.first_name && user.last_name 
                    ? `${user.first_name} ${user.last_name}` 
                    : user.username}</h1>
                <p className="perfil-rol">
                    <span>
                        {user.rol === 'adoptante' ? 'Adoptante' : 
                         user.rol === 'refugio' ? 'Refugio' : 
                         'Administrador'}
                    </span>
                </p>
            </div>

            {mensaje.texto && (
                <div className={`mensaje ${mensaje.tipo}`}>
                    {mensaje.tipo === 'success' ? '✅' : '❌'} {mensaje.texto}
                </div>
            )}

            <form onSubmit={handleSubmit} className="perfil-form">
                {/* Foto de perfil */}
                <div className="foto-section">
                    <div className="foto-preview">
                        {previsualizacion ? (
                            <img src={previsualizacion} alt="Perfil" />
                        ) : (
                            <div className="foto-placeholder">
                                {user.rol === 'refugio' ? '🏠' : '👤'}
                            </div>
                        )}
                    </div>
                    <div className="foto-upload">
                        <label htmlFor="foto_perfil" className="btn-upload">
                            📷 Cambiar foto
                        </label>
                        <input
                            type="file"
                            id="foto_perfil"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                    </div>
                </div>

                {/* Información básica */}
                <div className="form-section">
                    <h3>Información Personal</h3>
                    
                    <div className="form-row">
                        <div className="form-group">
                            <label>Nombre *</label>
                            <input
                                type="text"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Apellido *</label>
                            <input
                                type="text"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Teléfono</label>
                        <input
                            type="tel"
                            name="telefono"
                            value={formData.telefono}
                            onChange={handleChange}
                            placeholder="+56 9 1234 5678"
                        />
                    </div>
                </div>

                {/* Información de ubicación */}
                <div className="form-section">
                    <h3>📍 Ubicación</h3>
                    
                    <div className="form-group">
                        <label>Dirección</label>
                        <input
                            type="text"
                            name="direccion"
                            value={formData.direccion}
                            onChange={handleChange}
                            placeholder="Calle, número, depto."
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Ciudad</label>
                            <input
                                type="text"
                                name="ciudad"
                                value={formData.ciudad}
                                onChange={handleChange}
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Comuna</label>
                            <input
                                type="text"
                                name="comuna"
                                value={formData.comuna}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                {/* Campos adicionales para refugios */}
                {user.rol === 'refugio' && (
                    <div className="form-section">
                        <h3>🏠 Información del Refugio</h3>
                        
                        <div className="form-group">
                            <label>Nombre de la Institución *</label>
                            <input
                                type="text"
                                name="nombre_institucion"
                                value={formData.nombre_institucion}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Descripción</label>
                            <textarea
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                                rows="5"
                                placeholder="Cuéntanos sobre tu refugio..."
                            />
                        </div>
                    </div>
                )}

                {/* Información de cuenta */}
                <div className="form-section info-cuenta">
                    <h3>ℹ️ Información de Cuenta</h3>
                    <p><strong>Usuario:</strong> {user.username}</p>
                    <p><strong>Miembro desde:</strong> {new Date(user.fecha_registro).toLocaleDateString('es-ES')}</p>
                    <p><strong>Estado:</strong> {user.activo ? '✅ Activo' : '❌ Inactivo'}</p>
                    {user.rol === 'refugio' && (
                        <p><strong>Verificado:</strong> {user.verificado ? '✅ Sí' : '⏳ Pendiente'}</p>
                    )}
                </div>

                {/* Botones */}
                <div className="form-actions">
                    <button 
                        type="submit" 
                        className="btn-guardar"
                        disabled={loading}
                    >
                        {loading ? 'Guardando...' : '💾 Guardar Cambios'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Perfil;