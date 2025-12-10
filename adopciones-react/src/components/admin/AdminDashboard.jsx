import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import './Admin.css';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { usuario, token } = useAuth();
    const [estadisticas, setEstadisticas] = useState(null);
    const [loading, setLoading] = useState(true);
    const [vistaActual, setVistaActual] = useState('estadisticas');

    useEffect(() => {
        if (usuario?.rol !== 'administrador') {
            alert('No tienes permisos para acceder a esta sección');
            navigate('/');
            return;
        }
        cargarEstadisticas();
    }, []);

    const cargarEstadisticas = async () => {
        try {
            const response = await axios.get(
                'http://127.0.0.1:8000/api/usuarios/admin/estadisticas/',
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            setEstadisticas(response.data);
        } catch (error) {
            console.error('Error al cargar estadísticas:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Cargando panel de administración...</p>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            <div className="admin-header">
                <h1>👨‍💼 Panel de Administración</h1>
                <p>Bienvenido, {usuario.first_name || usuario.username}</p>
            </div>

            {/* Menú de navegación */}
            <div className="admin-nav">
                <button 
                    className={vistaActual === 'estadisticas' ? 'activo' : ''}
                    onClick={() => setVistaActual('estadisticas')}
                >
                    📊 Estadísticas
                </button>
                <button 
                    className={vistaActual === 'usuarios' ? 'activo' : ''}
                    onClick={() => setVistaActual('usuarios')}
                >
                    👥 Gestionar Usuarios
                </button>
                <button 
                    className={vistaActual === 'mascotas' ? 'activo' : ''}
                    onClick={() => setVistaActual('mascotas')}
                >
                    🐾 Moderar Mascotas
                </button>
            </div>

            {/* Contenido según vista */}
            {vistaActual === 'estadisticas' && estadisticas && (
                <div className="estadisticas-admin">
                    <h2>📈 Estadísticas Generales</h2>
                    
                    {/* Tarjetas de estadísticas de usuarios */}
                    <div className="stats-section">
                        <h3>Usuarios</h3>
                        <div className="stats-grid">
                            <div className="stat-card-admin total">
                                <span className="stat-icon">👥</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.usuarios.total}</span>
                                    <span className="stat-label">Total Usuarios</span>
                                </div>
                            </div>
                            <div className="stat-card-admin activos">
                                <span className="stat-icon">✅</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.usuarios.activos}</span>
                                    <span className="stat-label">Usuarios Activos</span>
                                </div>
                            </div>
                            <div className="stat-card-admin adoptantes">
                                <span className="stat-icon">🙋</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.usuarios.adoptantes}</span>
                                    <span className="stat-label">Adoptantes</span>
                                </div>
                            </div>
                            <div className="stat-card-admin refugios">
                                <span className="stat-icon">🏠</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.usuarios.refugios}</span>
                                    <span className="stat-label">Refugios</span>
                                </div>
                            </div>
                            <div className="stat-card-admin nuevos">
                                <span className="stat-icon">🆕</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.usuarios.nuevos_esta_semana}</span>
                                    <span className="stat-label">Nuevos (7 días)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tarjetas de estadísticas de mascotas */}
                    <div className="stats-section">
                        <h3>Mascotas</h3>
                        <div className="stats-grid">
                            <div className="stat-card-admin total">
                                <span className="stat-icon">🐾</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.mascotas.total}</span>
                                    <span className="stat-label">Total Mascotas</span>
                                </div>
                            </div>
                            <div className="stat-card-admin disponibles">
                                <span className="stat-icon">✅</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.mascotas.disponibles}</span>
                                    <span className="stat-label">Disponibles</span>
                                </div>
                            </div>
                            <div className="stat-card-admin reservadas">
                                <span className="stat-icon">⏳</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.mascotas.reservadas}</span>
                                    <span className="stat-label">Reservadas</span>
                                </div>
                            </div>
                            <div className="stat-card-admin adoptadas">
                                <span className="stat-icon">💚</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.mascotas.adoptadas}</span>
                                    <span className="stat-label">Adoptadas</span>
                                </div>
                            </div>
                            <div className="stat-card-admin pendientes">
                                <span className="stat-icon">⚠️</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.mascotas.pendientes_aprobacion}</span>
                                    <span className="stat-label">Pendientes Aprobación</span>
                                </div>
                            </div>
                            <div className="stat-card-admin nuevos">
                                <span className="stat-icon">🆕</span>
                                <div className="stat-info">
                                    <span className="stat-numero">{estadisticas.mascotas.nuevas_esta_semana}</span>
                                    <span className="stat-label">Nuevas (7 días)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Refugios más activos */}
                    <div className="stats-section">
                        <h3>🏆 Refugios Más Activos</h3>
                        <div className="refugios-activos">
                            {estadisticas.refugios_activos.map((refugio, index) => (
                                <div key={refugio.id} className="refugio-activo-card">
                                    <span className="posicion">#{index + 1}</span>
                                    <div className="refugio-info">
                                        <strong>{refugio.nombre}</strong>
                                        <small>📍 {refugio.ciudad}</small>
                                    </div>
                                    <span className="refugio-count">
                                        {refugio.mascotas_publicadas} mascotas
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {vistaActual === 'usuarios' && (
                <GestionUsuarios token={token} />
            )}

            {vistaActual === 'mascotas' && (
                <ModeracionMascotas token={token} />
            )}
        </div>
    );
};

// Componente para gestionar usuarios
const GestionUsuarios = ({ token }) => {
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtroRol, setFiltroRol] = useState('');
    const [filtroActivo, setFiltroActivo] = useState('');
    const [busqueda, setBusqueda] = useState('');

    useEffect(() => {
        cargarUsuarios();
    }, [filtroRol, filtroActivo]);

    const cargarUsuarios = async () => {
        try {
            const params = new URLSearchParams();
            if (filtroRol) params.append('rol', filtroRol);
            if (filtroActivo) params.append('activo', filtroActivo);
            if (busqueda) params.append('buscar', busqueda);

            const response = await axios.get(
                `http://127.0.0.1:8000/api/usuarios/admin/usuarios/?${params.toString()}`,
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            setUsuarios(response.data);
        } catch (error) {
            console.error('Error al cargar usuarios:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCambiarEstado = async (userId, accion) => {
        try {
            await axios.patch(
                `http://127.0.0.1:8000/api/usuarios/admin/usuarios/${userId}/estado/`,
                { accion },
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            alert(`Usuario ${accion === 'activar' ? 'activado' : 'desactivado'} exitosamente`);
            cargarUsuarios();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al cambiar estado del usuario');
        }
    };

    const handleEliminar = async (userId, username) => {
        if (!window.confirm(`¿Estás seguro de eliminar al usuario ${username}? Esta acción es permanente.`)) {
            return;
        }

        try {
            await axios.delete(
                `http://127.0.0.1:8000/api/usuarios/admin/usuarios/${userId}/eliminar/`,
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            alert('Usuario eliminado exitosamente');
            cargarUsuarios();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al eliminar usuario');
        }
    };

    const handleBuscar = () => {
        cargarUsuarios();
    };

    if (loading) {
        return <div className="loading"><div className="spinner"></div></div>;
    }

    return (
        <div className="gestion-usuarios">
            <h2>👥 Gestión de Usuarios</h2>

            {/* Filtros */}
            <div className="filtros-admin">
                <input
                    type="text"
                    placeholder="🔍 Buscar usuario..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleBuscar()}
                />
                <select value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)}>
                    <option value="">Todos los roles</option>
                    <option value="adoptante">Adoptantes</option>
                    <option value="refugio">Refugios</option>
                    <option value="administrador">Administradores</option>
                </select>
                <select value={filtroActivo} onChange={(e) => setFiltroActivo(e.target.value)}>
                    <option value="">Todos los estados</option>
                    <option value="true">Activos</option>
                    <option value="false">Inactivos</option>
                </select>
                <button onClick={handleBuscar} className="btn-buscar">Buscar</button>
            </div>

            {/* Tabla de usuarios */}
            <div className="tabla-usuarios-admin">
                {usuarios.map(user => (
                    <div key={user.id} className="usuario-card-admin">
                        <div className="usuario-info">
                            <h4>{user.first_name && user.last_name ? 
                                `${user.first_name} ${user.last_name}` : 
                                user.username}
                            </h4>
                            <p className="usuario-email">{user.email}</p>
                            <div className="usuario-badges">
                                <span className={`badge-rol ${user.rol}`}>
                                    {user.rol}
                                </span>
                                <span className={`badge-estado ${user.activo ? 'activo' : 'inactivo'}`}>
                                    {user.activo ? '✅ Activo' : '❌ Inactivo'}
                                </span>
                            </div>
                            {user.ciudad && (
                                <p className="usuario-ubicacion">📍 {user.ciudad}</p>
                            )}
                        </div>

                        <div className="usuario-acciones">
                            {user.activo ? (
                                <button 
                                    onClick={() => handleCambiarEstado(user.id, 'desactivar')}
                                    className="btn-accion desactivar"
                                >
                                    🔒 Desactivar
                                </button>
                            ) : (
                                <button 
                                    onClick={() => handleCambiarEstado(user.id, 'activar')}
                                    className="btn-accion activar"
                                >
                                    🔓 Activar
                                </button>
                            )}
                            <button 
                                onClick={() => handleEliminar(user.id, user.username)}
                                className="btn-accion eliminar"
                            >
                                🗑️ Eliminar
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Componente para moderar mascotas
const ModeracionMascotas = ({ token }) => {
    const [mascotasPendientes, setMascotasPendientes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarMascotasPendientes();
    }, []);

    const cargarMascotasPendientes = async () => {
        try {
            const response = await axios.get(
                'http://127.0.0.1:8000/api/usuarios/admin/mascotas/pendientes/',
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            setMascotasPendientes(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleModerar = async (mascotaId, accion, nombre) => {
        const mensaje = accion === 'aprobar' ? 
            `¿Aprobar la publicación de ${nombre}?` : 
            `¿Rechazar la publicación de ${nombre}? Esto la ocultará permanentemente.`;

        if (!window.confirm(mensaje)) {
            return;
        }

        try {
            await axios.patch(
                `http://127.0.0.1:8000/api/usuarios/admin/mascotas/${mascotaId}/moderar/`,
                { accion },
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            alert(`Publicación ${accion === 'aprobar' ? 'aprobada' : 'rechazada'} exitosamente`);
            cargarMascotasPendientes();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al moderar la publicación');
        }
    };

    if (loading) {
        return <div className="loading"><div className="spinner"></div></div>;
    }

    return (
        <div className="moderacion-mascotas">
            <h2>🐾 Moderación de Mascotas</h2>

            {mascotasPendientes.length === 0 ? (
                <div className="no-pendientes">
                    <h3>✅ No hay publicaciones pendientes</h3>
                    <p>Todas las mascotas han sido moderadas</p>
                </div>
            ) : (
                <div className="mascotas-pendientes-grid">
                    {mascotasPendientes.map(mascota => (
                        <div key={mascota.id} className="mascota-pendiente-card">
                            <div className="mascota-imagen">
                                <img 
                                    src={mascota.foto_principal 
                                        ? `http://127.0.0.1:8000${mascota.foto_principal}`
                                        : 'https://via.placeholder.com/300x200?text=Sin+foto'
                                    }
                                    alt={mascota.nombre}
                                />
                            </div>
                            <div className="mascota-info">
                                <h4>{mascota.nombre}</h4>
                                <p>{mascota.especie} • {mascota.edad} • {mascota.sexo}</p>
                                <p className="mascota-refugio">🏠 {mascota.refugio_nombre}</p>
                                <p className="mascota-ubicacion">📍 {mascota.ciudad}</p>
                                <p className="mascota-descripcion-corta">
                                    {mascota.descripcion.substring(0, 100)}...
                                </p>
                            </div>
                            <div className="mascota-acciones-moderacion">
                                <button 
                                    onClick={() => handleModerar(mascota.id, 'aprobar', mascota.nombre)}
                                    className="btn-aprobar"
                                >
                                    ✅ Aprobar
                                </button>
                                <button 
                                    onClick={() => handleModerar(mascota.id, 'rechazar', mascota.nombre)}
                                    className="btn-rechazar"
                                >
                                    ❌ Rechazar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;