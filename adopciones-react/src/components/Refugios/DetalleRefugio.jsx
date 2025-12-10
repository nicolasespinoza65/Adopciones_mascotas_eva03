import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Refugios.css';

const DetalleRefugio = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [refugio, setRefugio] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarRefugio();
    }, [id]);

    const cargarRefugio = async () => {
        try {
            const response = await axios.get(
                `http://127.0.0.1:8000/api/usuarios/refugios/${id}/`
            );
            setRefugio(response.data);
        } catch (error) {
            console.error('Error:', error);
            alert('No se pudo cargar la información del refugio');
            navigate('/refugios');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Cargando información...</p>
            </div>
        );
    }

    if (!refugio) {
        return <div>Refugio no encontrado</div>;
    }

    return (
        <div className="detalle-refugio-container">
            <button onClick={() => navigate('/refugios')} className="btn-volver">
                ← Volver a refugios
            </button>

            <div className="refugio-header-detalle">
                <div className="refugio-foto-grande">
                    {refugio.foto_perfil ? (
                        <img 
                            src={`http://127.0.0.1:8000${refugio.foto_perfil}`}
                            alt={refugio.nombre_institucion}
                        />
                    ) : (
                        <div className="refugio-placeholder-grande">🏠</div>
                    )}
                </div>

                <div className="refugio-info-principal">
                    <h1>{refugio.nombre_institucion || refugio.username}</h1>
                    
                    <div className="refugio-contacto-info">
                        {refugio.ciudad && (
                            <p>📍 {refugio.ciudad}{refugio.comuna && `, ${refugio.comuna}`}</p>
                        )}
                        {refugio.telefono && (
                            <p>📞 {refugio.telefono}</p>
                        )}
                        {refugio.email && (
                            <p>✉️ {refugio.email}</p>
                        )}
                        {refugio.direccion && (
                            <p>🏢 {refugio.direccion}</p>
                        )}
                    </div>

                    {/* Estadísticas */}
                    <div className="refugio-estadisticas">
                        <div className="stat-badge">
                            <span className="stat-numero">{refugio.estadisticas.total_mascotas}</span>
                            <span className="stat-texto">Total Mascotas</span>
                        </div>
                        <div className="stat-badge disponible">
                            <span className="stat-numero">{refugio.estadisticas.disponibles}</span>
                            <span className="stat-texto">Disponibles</span>
                        </div>
                        <div className="stat-badge adoptado">
                            <span className="stat-numero">{refugio.estadisticas.adoptadas}</span>
                            <span className="stat-texto">Adoptadas</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Descripción */}
            {refugio.descripcion && (
                <div className="refugio-descripcion-completa">
                    <h2>📝 Sobre Nosotros</h2>
                    <p>{refugio.descripcion}</p>
                </div>
            )}

            {/* Mascotas del refugio */}
            <div className="refugio-mascotas-section">
                <h2>🐾 Mascotas Disponibles</h2>
                
                {refugio.mascotas && refugio.mascotas.length > 0 ? (
                    <div className="mascotas-grid-refugio">
                        {refugio.mascotas.map(mascota => (
                            <Link 
                                key={mascota.id}
                                to={`/mascotas/${mascota.id}`}
                                className="mascota-card-mini"
                            >
                                <div className="mascota-imagen-mini">
                                    <img 
                                        src={mascota.foto_principal 
                                            ? `http://127.0.0.1:8000${mascota.foto_principal}`
                                            : 'https://via.placeholder.com/200?text=Sin+foto'
                                        }
                                        alt={mascota.nombre}
                                    />
                                </div>
                                <div className="mascota-info-mini">
                                    <h4>{mascota.nombre}</h4>
                                    <p>{mascota.especie} • {mascota.edad}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="no-mascotas-refugio">
                        Este refugio no tiene mascotas disponibles en este momento
                    </p>
                )}
            </div>
        </div>
    );
};

export default DetalleRefugio;