import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import './Mascotas.css';

const MisSolicitudes = () => {
    const navigate = useNavigate();
    const { usuario, token } = useAuth();
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (usuario?.rol !== 'adoptante') {
            alert('Solo los adoptantes pueden acceder a esta sección');
            navigate('/');
            return;
        }
        cargarMisSolicitudes();
    }, []);

    const cargarMisSolicitudes = async () => {
        try {
            const response = await axios.get(
                'http://127.0.0.1:8000/api/mascotas/solicitudes/mis-solicitudes/',
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            setSolicitudes(response.data);
        } catch (error) {
            console.error('Error al cargar solicitudes:', error);
            alert('Error al cargar tus solicitudes');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelar = async (solicitudId, nombreMascota) => {
        if (!window.confirm(`¿Estás seguro de cancelar tu solicitud para adoptar a ${nombreMascota}?`)) {
            return;
        }

        try {
            await axios.delete(
                `http://127.0.0.1:8000/api/mascotas/solicitudes/${solicitudId}/cancelar/`,
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            alert('Solicitud cancelada exitosamente');
            cargarMisSolicitudes();
        } catch (error) {
            console.error('Error:', error);
            alert(error.response?.data?.error || 'Error al cancelar la solicitud');
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Cargando solicitudes...</p>
            </div>
        );
    }

    const solicitudesPendientes = solicitudes.filter(s => s.estado === 'pendiente');
    const solicitudesAprobadas = solicitudes.filter(s => s.estado === 'aprobada');
    const solicitudesRechazadas = solicitudes.filter(s => s.estado === 'rechazada');
    const solicitudesCanceladas = solicitudes.filter(s => s.estado === 'cancelada');

    return (
        <div className="mis-solicitudes-container">
            <div className="solicitudes-header">
                <h1>💌 Mis Solicitudes de Adopción</h1>
                <Link to="/mascotas" className="btn-primary">
                    🔍 Buscar más mascotas
                </Link>
            </div>

            {/* Estadísticas */}
            <div className="estadisticas-solicitudes">
                <div className="stat-card-solicitud pendiente">
                    <span className="stat-numero">{solicitudesPendientes.length}</span>
                    <span className="stat-label">Pendientes</span>
                </div>
                <div className="stat-card-solicitud aprobada">
                    <span className="stat-numero">{solicitudesAprobadas.length}</span>
                    <span className="stat-label">Aprobadas</span>
                </div>
                <div className="stat-card-solicitud rechazada">
                    <span className="stat-numero">{solicitudesRechazadas.length}</span>
                    <span className="stat-label">Rechazadas</span>
                </div>
            </div>

            {/* Solicitudes pendientes */}
            {solicitudesPendientes.length > 0 && (
                <div className="solicitudes-section-adoptante">
                    <h2>⏳ Esperando Respuesta del Refugio</h2>
                    <div className="solicitudes-grid-adoptante">
                        {solicitudesPendientes.map(solicitud => (
                            <div key={solicitud.id} className="solicitud-card-adoptante pendiente">
                                <Link to={`/mascotas/${solicitud.mascota.id}`} className="mascota-link">
                                    <div className="mascota-imagen-solicitud">
                                        <img 
                                            src={solicitud.mascota.foto_principal 
                                                ? `http://127.0.0.1:8000${solicitud.mascota.foto_principal}`
                                                : 'https://via.placeholder.com/200?text=Sin+foto'
                                            }
                                            alt={solicitud.mascota.nombre}
                                        />
                                    </div>
                                    <div className="mascota-info-card">
                                        <h3>{solicitud.mascota.nombre}</h3>
                                        <p>{solicitud.mascota.especie} • {solicitud.mascota.edad}</p>
                                    </div>
                                </Link>

                                <div className="solicitud-info-card">
                                    <div className="info-item-card">
                                        <span className="icono">📅</span>
                                        <div>
                                            <small>Enviada el</small>
                                            <strong>{new Date(solicitud.fecha_solicitud).toLocaleDateString()}</strong>
                                        </div>
                                    </div>

                                    <div className="info-item-card">
                                        <span className="icono">🏠</span>
                                        <div>
                                            <small>Refugio</small>
                                            <strong>{solicitud.mascota.refugio_nombre || 'Sin nombre'}</strong>
                                        </div>
                                    </div>
                                </div>

                                {solicitud.mensaje && (
                                    <div className="mi-mensaje">
                                        <strong>Tu mensaje:</strong>
                                        <p>{solicitud.mensaje}</p>
                                    </div>
                                )}

                                <button 
                                    onClick={() => handleCancelar(solicitud.id, solicitud.mascota.nombre)}
                                    className="btn-cancelar-solicitud"
                                >
                                    🗑️ Cancelar Solicitud
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Solicitudes aprobadas */}
            {solicitudesAprobadas.length > 0 && (
                <div className="solicitudes-section-adoptante">
                    <h2>✅ Solicitudes Aprobadas</h2>
                    <div className="solicitudes-grid-adoptante">
                        {solicitudesAprobadas.map(solicitud => (
                            <div key={solicitud.id} className="solicitud-card-adoptante aprobada">
                                <div className="badge-resultado aprobada">
                                    ✅ ¡Felicidades! Tu solicitud fue aprobada
                                </div>

                                <Link to={`/mascotas/${solicitud.mascota.id}`} className="mascota-link">
                                    <div className="mascota-imagen-solicitud">
                                        <img 
                                            src={solicitud.mascota.foto_principal 
                                                ? `http://127.0.0.1:8000${solicitud.mascota.foto_principal}`
                                                : 'https://via.placeholder.com/200?text=Sin+foto'
                                            }
                                            alt={solicitud.mascota.nombre}
                                        />
                                    </div>
                                    <div className="mascota-info-card">
                                        <h3>{solicitud.mascota.nombre}</h3>
                                        <p>{solicitud.mascota.especie} • {solicitud.mascota.edad}</p>
                                    </div>
                                </Link>

                                {solicitud.respuesta_refugio && (
                                    <div className="respuesta-refugio-card aprobada">
                                        <strong>Mensaje del refugio:</strong>
                                        <p>{solicitud.respuesta_refugio}</p>
                                    </div>
                                )}

                                <div className="fecha-respuesta">
                                    Respondido: {new Date(solicitud.fecha_respuesta).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Solicitudes rechazadas */}
            {solicitudesRechazadas.length > 0 && (
                <div className="solicitudes-section-adoptante">
                    <h2>❌ Solicitudes Rechazadas</h2>
                    <div className="solicitudes-grid-adoptante">
                        {solicitudesRechazadas.map(solicitud => (
                            <div key={solicitud.id} className="solicitud-card-adoptante rechazada">
                                <div className="badge-resultado rechazada">
                                    ❌ Solicitud no aprobada
                                </div>

                                <Link to={`/mascotas/${solicitud.mascota.id}`} className="mascota-link">
                                    <div className="mascota-imagen-solicitud">
                                        <img 
                                            src={solicitud.mascota.foto_principal 
                                                ? `http://127.0.0.1:8000${solicitud.mascota.foto_principal}`
                                                : 'https://via.placeholder.com/200?text=Sin+foto'
                                            }
                                            alt={solicitud.mascota.nombre}
                                        />
                                    </div>
                                    <div className="mascota-info-card">
                                        <h3>{solicitud.mascota.nombre}</h3>
                                        <p>{solicitud.mascota.especie} • {solicitud.mascota.edad}</p>
                                    </div>
                                </Link>

                                {solicitud.respuesta_refugio && (
                                    <div className="respuesta-refugio-card rechazada">
                                        <strong>Motivo:</strong>
                                        <p>{solicitud.respuesta_refugio}</p>
                                    </div>
                                )}

                                <div className="fecha-respuesta">
                                    Respondido: {new Date(solicitud.fecha_respuesta).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {solicitudes.length === 0 && (
                <div className="no-solicitudes-adoptante">
                    <h3>📭 Aún no has enviado solicitudes</h3>
                    <p>Explora las mascotas disponibles y encuentra tu compañero perfecto</p>
                    <Link to="/mascotas" className="btn-primary">
                        Ver Mascotas Disponibles
                    </Link>
                </div>
            )}
        </div>
    );
};

export default MisSolicitudes;