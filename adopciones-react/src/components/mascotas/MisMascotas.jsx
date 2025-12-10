import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import './Mascotas.css';

const MisMascotas = () => {
    const navigate = useNavigate();
    const { usuario, token } = useAuth();
    const [mascotas, setMascotas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState('todas');
    const [vistaActual, setVistaActual] = useState('mascotas');

    useEffect(() => {
        if (usuario?.rol !== 'refugio') {
            alert('Solo los refugios pueden acceder a esta sección');
            navigate('/');
            return;
        }
        cargarMisMascotas();
    }, []);

    const cargarMisMascotas = async () => {
        try {
            const response = await axios.get(
                'http://127.0.0.1:8000/api/mascotas/mis-mascotas/',
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            setMascotas(response.data);
        } catch (error) {
            console.error('Error al cargar mascotas:', error);
            alert('Error al cargar tus mascotas');
        } finally {
            setLoading(false);
        }
    };

    const handleEliminar = async (id, nombre) => {
        if (!window.confirm(`¿Estás seguro de eliminar la publicación de ${nombre}?`)) {
            return;
        }

        try {
            await axios.delete(
                `http://127.0.0.1:8000/api/mascotas/${id}/eliminar/`,
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            
            setMascotas(mascotas.filter(m => m.id !== id));
            alert('Mascota eliminada exitosamente');
        } catch (error) {
            console.error('Error al eliminar:', error);
            alert('Error al eliminar la mascota');
        }
    };

    const handleCambiarEstado = async (id, nuevoEstado) => {
        try {
            await axios.patch(
                `http://127.0.0.1:8000/api/mascotas/${id}/cambiar-estado/`,
                { estado: nuevoEstado },
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            alert('Estado actualizado exitosamente');
            cargarMisMascotas();
        } catch (error) {
            console.error('Error al cambiar estado:', error);
            alert('Error al cambiar el estado');
        }
    };

    const getEstadoMascota = (mascota) => {
        if (!mascota.aprobado && mascota.activo) return 'pendiente';
        if (!mascota.aprobado && !mascota.activo) return 'rechazado';
        return mascota.estado;
    };

    const mascotasFiltradas = filtroEstado === 'todas' 
        ? mascotas 
        : mascotas.filter(m => getEstadoMascota(m) === filtroEstado);

    const estadisticas = {
        total: mascotas.length,
        disponibles: mascotas.filter(m => getEstadoMascota(m) === 'disponible').length,
        reservadas: mascotas.filter(m => m.estado === 'reservado').length,
        adoptadas: mascotas.filter(m => m.estado === 'adoptado').length,
        pendientes: mascotas.filter(m => !m.aprobado && m.activo).length,
        rechazadas: mascotas.filter(m => !m.aprobado && !m.activo).length
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Cargando mascotas...</p>
            </div>
        );
    }

    return (
        <div className="mis-mascotas-container">
            <div className="mis-mascotas-header">
                <h1>🏠 Gestión de Mascotas y Solicitudes</h1>
                <Link to="/publicar-mascota" className="btn-primary">
                    ➕ Publicar Nueva Mascota
                </Link>
            </div>

            {/* Menú de navegación */}
            <div className="tabs-refugio">
                <button 
                    className={vistaActual === 'mascotas' ? 'activo' : ''}
                    onClick={() => setVistaActual('mascotas')}
                >
                    🐾 Mis Mascotas
                </button>
                <button 
                    className={vistaActual === 'solicitudes' ? 'activo' : ''}
                    onClick={() => setVistaActual('solicitudes')}
                >
                    💌 Solicitudes de Adopción
                </button>
            </div>

            {/* Vista de Mascotas */}
            {vistaActual === 'mascotas' && (
                <>
                    {/* Estadísticas */}
                    <div className="estadisticas">
                        <div className="stat-card">
                            <span className="stat-numero">{estadisticas.total}</span>
                            <span className="stat-label">Total Publicadas</span>
                        </div>
                        <div className="stat-card disponible">
                            <span className="stat-numero">{estadisticas.disponibles}</span>
                            <span className="stat-label">Disponibles</span>
                        </div>
                        <div className="stat-card reservado">
                            <span className="stat-numero">{estadisticas.reservadas}</span>
                            <span className="stat-label">Reservadas</span>
                        </div>
                        <div className="stat-card adoptado">
                            <span className="stat-numero">{estadisticas.adoptadas}</span>
                            <span className="stat-label">Adoptadas</span>
                        </div>
                        <div className="stat-card pendiente">
                            <span className="stat-numero">{estadisticas.pendientes}</span>
                            <span className="stat-label">Pendientes</span>
                        </div>
                        <div className="stat-card rechazado">
                            <span className="stat-numero">{estadisticas.rechazadas}</span>
                            <span className="stat-label">Rechazadas</span>
                        </div>
                    </div>

                    {/* Filtros */}
                    <div className="filtros-estado">
                        <button 
                            className={filtroEstado === 'todas' ? 'activo' : ''}
                            onClick={() => setFiltroEstado('todas')}
                        >
                            Todas
                        </button>
                        <button 
                            className={filtroEstado === 'disponible' ? 'activo' : ''}
                            onClick={() => setFiltroEstado('disponible')}
                        >
                            Disponibles
                        </button>
                        <button 
                            className={filtroEstado === 'reservado' ? 'activo' : ''}
                            onClick={() => setFiltroEstado('reservado')}
                        >
                            Reservadas
                        </button>
                        <button 
                            className={filtroEstado === 'adoptado' ? 'activo' : ''}
                            onClick={() => setFiltroEstado('adoptado')}
                        >
                            Adoptadas
                        </button>
                        <button 
                            className={filtroEstado === 'pendiente' ? 'activo' : ''}
                            onClick={() => setFiltroEstado('pendiente')}
                        >
                            Pendientes
                        </button>
                        <button 
                            className={filtroEstado === 'rechazado' ? 'activo' : ''}
                            onClick={() => setFiltroEstado('rechazado')}
                        >
                            Rechazadas
                        </button>
                    </div>

                    {/* Lista de mascotas */}
                    {mascotasFiltradas.length === 0 ? (
                        <div className="no-mascotas">
                            <h3>😿 No tienes mascotas publicadas</h3>
                            <p>Comienza publicando tu primera mascota</p>
                            <Link to="/publicar-mascota" className="btn-primary">
                                Publicar Mascota
                            </Link>
                        </div>
                    ) : (
                        <div className="tabla-mascotas">
                            {mascotasFiltradas.map(mascota => {
                                const estadoActual = getEstadoMascota(mascota);
                                
                                return (
                                    <div key={mascota.id} className="mascota-item">
                                        <div className="mascota-imagen-mini">
                                            <img 
                                                src={mascota.foto_principal 
                                                    ? `http://127.0.0.1:8000${mascota.foto_principal}`
                                                    : 'https://via.placeholder.com/100?text=Sin+foto'
                                                }
                                                alt={mascota.nombre}
                                            />
                                        </div>

                                        <div className="mascota-info-grid">
                                            <div className="mascota-principal">
                                                <h3>{mascota.nombre}</h3>
                                                <p className="mascota-detalles">
                                                    {mascota.especie} • {mascota.edad} • {mascota.sexo}
                                                </p>
                                                <p className="mascota-ubicacion">
                                                    📍 {mascota.ciudad}
                                                </p>
                                            </div>

                                            <div className="mascota-estado-selector">
                                                <label>Estado:</label>
                                                {estadoActual === 'pendiente' ? (
                                                    <span className="estado-badge pendiente">
                                                        ⏳ Pendiente de Aprobación
                                                    </span>
                                                ) : estadoActual === 'rechazado' ? (
                                                    <span className="estado-badge rechazado">
                                                        ❌ Rechazado por Admin
                                                    </span>
                                                ) : (
                                                    <select
                                                        value={mascota.estado}
                                                        onChange={(e) => handleCambiarEstado(mascota.id, e.target.value)}
                                                        className={`estado-select ${mascota.estado}`}
                                                    >
                                                        <option value="disponible">✅ Disponible</option>
                                                        <option value="reservado">⏳ Reservado</option>
                                                        <option value="adoptado">💚 Adoptado</option>
                                                    </select>
                                                )}
                                            </div>

                                            <div className="mascota-fecha">
                                                <small>
                                                    Publicado: {new Date(mascota.fecha_publicacion).toLocaleDateString()}
                                                </small>
                                            </div>
                                        </div>

                                        <div className="mascota-acciones">
                                            <Link 
                                                to={`/mascotas/${mascota.id}`}
                                                className="btn-accion ver"
                                                title="Ver detalle"
                                            >
                                                👁️ Ver
                                            </Link>
                                            {mascota.aprobado && (
                                                <Link 
                                                    to={`/editar-mascota/${mascota.id}`}
                                                    className="btn-accion editar"
                                                    title="Editar"
                                                >
                                                    ✏️ Editar
                                                </Link>
                                            )}
                                            <button 
                                                onClick={() => handleEliminar(mascota.id, mascota.nombre)}
                                                className="btn-accion eliminar"
                                                title="Eliminar"
                                            >
                                                🗑️ Eliminar
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}

            {/* Vista de Solicitudes */}
            {vistaActual === 'solicitudes' && (
                <GestionSolicitudes token={token} />
            )}
        </div>
    );
};

// Componente para gestionar solicitudes de adopción
const GestionSolicitudes = ({ token }) => {
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState('');

    useEffect(() => {
        cargarSolicitudes();
    }, [filtroEstado]);

    const cargarSolicitudes = async () => {
        try {
            const params = filtroEstado ? `?estado=${filtroEstado}` : '';
            const response = await axios.get(
                `http://127.0.0.1:8000/api/mascotas/solicitudes/refugio/${params}`,
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            setSolicitudes(response.data);
        } catch (error) {
            console.error('Error al cargar solicitudes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleResponder = async (solicitudId, estado, nombreAdoptante) => {
        const mensaje = estado === 'aprobada' ?
            `¿Aprobar la solicitud de ${nombreAdoptante}?` :
            `¿Rechazar la solicitud de ${nombreAdoptante}?`;

        const respuesta = window.prompt(mensaje + '\n\nEscribe un mensaje opcional para el adoptante:');
        if (respuesta === null) return; // Usuario canceló

        try {
            await axios.patch(
                `http://127.0.0.1:8000/api/mascotas/solicitudes/${solicitudId}/responder/`,
                { 
                    estado,
                    respuesta_refugio: respuesta || (estado === 'aprobada' ? 'Solicitud aprobada' : 'Solicitud rechazada')
                },
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            alert(`Solicitud ${estado === 'aprobada' ? 'aprobada' : 'rechazada'} exitosamente`);
            cargarSolicitudes();
        } catch (error) {
            console.error('Error:', error);
            alert(error.response?.data?.error || 'Error al responder la solicitud');
        }
    };

    if (loading) {
        return <div className="loading"><div className="spinner"></div></div>;
    }

    const solicitudesPendientes = solicitudes.filter(s => s.estado === 'pendiente');
    const solicitudesRespondidas = solicitudes.filter(s => s.estado !== 'pendiente');

    return (
        <div className="gestion-solicitudes">
            <h2>💌 Solicitudes de Adopción</h2>

            {/* Filtros */}
            <div className="filtros-solicitudes">
                <button 
                    className={filtroEstado === '' ? 'activo' : ''}
                    onClick={() => setFiltroEstado('')}
                >
                    Todas
                </button>
                <button 
                    className={filtroEstado === 'pendiente' ? 'activo' : ''}
                    onClick={() => setFiltroEstado('pendiente')}
                >
                    Pendientes
                </button>
                <button 
                    className={filtroEstado === 'aprobada' ? 'activo' : ''}
                    onClick={() => setFiltroEstado('aprobada')}
                >
                    Aprobadas
                </button>
                <button 
                    className={filtroEstado === 'rechazada' ? 'activo' : ''}
                    onClick={() => setFiltroEstado('rechazada')}
                >
                    Rechazadas
                </button>
            </div>

            {/* Solicitudes pendientes */}
            {solicitudesPendientes.length > 0 && (
                <div className="solicitudes-section">
                    <h3>⏳ Pendientes de Respuesta ({solicitudesPendientes.length})</h3>
                    <div className="solicitudes-grid">
                        {solicitudesPendientes.map(solicitud => (
                            <div key={solicitud.id} className="solicitud-card">
                                <div className="solicitud-header">
                                    <div className="mascota-info-solicitud">
                                        <img 
                                            src={solicitud.mascota.foto_principal 
                                                ? `http://127.0.0.1:8000${solicitud.mascota.foto_principal}`
                                                : 'https://via.placeholder.com/80?text=Sin+foto'
                                            }
                                            alt={solicitud.mascota.nombre}
                                        />
                                        <div>
                                            <h4>{solicitud.mascota.nombre}</h4>
                                            <small>{solicitud.mascota.especie} • {solicitud.mascota.edad}</small>
                                        </div>
                                    </div>
                                    <span className="fecha-solicitud">
                                        {new Date(solicitud.fecha_solicitud).toLocaleDateString()}
                                    </span>
                                </div>

                                <div className="adoptante-info">
                                    <h5>👤 Adoptante</h5>
                                    <p><strong>{solicitud.adoptante.first_name} {solicitud.adoptante.last_name}</strong></p>
                                    <p>📧 {solicitud.adoptante.email}</p>
                                    <p>📞 {solicitud.telefono_contacto}</p>
                                    <p>📍 {solicitud.direccion_completa}</p>
                                </div>

                                {solicitud.experiencia_mascotas && (
                                    <div className="solicitud-detalle">
                                        <h5>🐾 Experiencia con mascotas</h5>
                                        <p>{solicitud.experiencia_mascotas}</p>
                                    </div>
                                )}

                                {solicitud.mensaje && (
                                    <div className="solicitud-detalle">
                                        <h5>💬 Mensaje</h5>
                                        <p>{solicitud.mensaje}</p>
                                    </div>
                                )}

                                <div className="solicitud-acciones">
                                    <button 
                                        onClick={() => handleResponder(solicitud.id, 'aprobada', `${solicitud.adoptante.first_name} ${solicitud.adoptante.last_name}`)}
                                        className="btn-aprobar"
                                    >
                                        ✅ Aprobar
                                    </button>
                                    <button 
                                        onClick={() => handleResponder(solicitud.id, 'rechazada', `${solicitud.adoptante.first_name} ${solicitud.adoptante.last_name}`)}
                                        className="btn-rechazar"
                                    >
                                        ❌ Rechazar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Solicitudes respondidas */}
            {solicitudesRespondidas.length > 0 && (
                <div className="solicitudes-section">
                    <h3>📋 Historial de Solicitudes ({solicitudesRespondidas.length})</h3>
                    <div className="solicitudes-grid">
                        {solicitudesRespondidas.map(solicitud => (
                            <div key={solicitud.id} className={`solicitud-card ${solicitud.estado}`}>
                                <div className="solicitud-header">
                                    <div className="mascota-info-solicitud">
                                        <img 
                                            src={solicitud.mascota.foto_principal 
                                                ? `http://127.0.0.1:8000${solicitud.mascota.foto_principal}`
                                                : 'https://via.placeholder.com/80?text=Sin+foto'
                                            }
                                            alt={solicitud.mascota.nombre}
                                        />
                                        <div>
                                            <h4>{solicitud.mascota.nombre}</h4>
                                            <small>{solicitud.mascota.especie}</small>
                                        </div>
                                    </div>
                                    <span className={`estado-badge ${solicitud.estado}`}>
                                        {solicitud.estado === 'aprobada' ? '✅ Aprobada' : '❌ Rechazada'}
                                    </span>
                                </div>

                                <div className="adoptante-info-mini">
                                    <p><strong>{solicitud.adoptante.first_name} {solicitud.adoptante.last_name}</strong></p>
                                    <small>{new Date(solicitud.fecha_respuesta).toLocaleDateString()}</small>
                                </div>

                                {solicitud.respuesta_refugio && (
                                    <div className="respuesta-refugio">
                                        <strong>Tu respuesta:</strong>
                                        <p>{solicitud.respuesta_refugio}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {solicitudes.length === 0 && (
                <div className="no-solicitudes">
                    <h3>📭 No hay solicitudes</h3>
                    <p>Aún no has recibido solicitudes de adopción</p>
                </div>
            )}
        </div>
    );
};

export default MisMascotas;