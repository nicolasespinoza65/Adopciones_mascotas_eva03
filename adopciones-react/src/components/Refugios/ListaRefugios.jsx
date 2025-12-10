import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Refugios.css';

const ListaRefugios = () => {
    const [refugios, setRefugios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [ciudad, setCiudad] = useState('');

    useEffect(() => {
        cargarRefugios();
    }, []);

    const cargarRefugios = async () => {
        try {
            const params = new URLSearchParams();
            if (busqueda) params.append('buscar', busqueda);
            if (ciudad) params.append('ciudad', ciudad);

            const response = await axios.get(
                `http://127.0.0.1:8000/api/usuarios/refugios/?${params.toString()}`
            );
            setRefugios(response.data);
        } catch (error) {
            console.error('Error al cargar refugios:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBuscar = () => {
        setLoading(true);
        cargarRefugios();
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Cargando refugios...</p>
            </div>
        );
    }

    return (
        <div className="refugios-container">
            <div className="refugios-header">
                <h1>🏠 Refugios de Animales</h1>
                <p>Conoce a los refugios que cuidan de estas adorables mascotas</p>
            </div>

            {/* Filtros */}
            <div className="filtros-refugios">
                <input
                    type="text"
                    placeholder="🔍 Buscar refugio..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleBuscar()}
                    className="filtro-input"
                />
                <input
                    type="text"
                    placeholder="📍 Ciudad"
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleBuscar()}
                    className="filtro-input"
                />
                <button onClick={handleBuscar} className="btn-buscar">
                    Buscar
                </button>
            </div>

            {refugios.length === 0 ? (
                <div className="no-refugios">
                    <h3>😿 No se encontraron refugios</h3>
                    <p>Intenta cambiar los filtros de búsqueda</p>
                </div>
            ) : (
                <div className="refugios-grid">
                    {refugios.map(refugio => (
                        <Link 
                            key={refugio.id} 
                            to={`/refugios/${refugio.id}`}
                            className="refugio-card"
                        >
                            <div className="refugio-foto">
                                {refugio.foto_perfil ? (
                                    <img 
                                        src={`http://127.0.0.1:8000${refugio.foto_perfil}`}
                                        alt={refugio.nombre_institucion}
                                    />
                                ) : (
                                    <div className="refugio-placeholder">🏠</div>
                                )}
                            </div>
                            
                            <div className="refugio-info">
                                <h3>{refugio.nombre_institucion || refugio.username}</h3>
                                
                                {refugio.descripcion && (
                                    <p className="refugio-descripcion">
                                        {refugio.descripcion.substring(0, 150)}
                                        {refugio.descripcion.length > 150 ? '...' : ''}
                                    </p>
                                )}
                                
                                <div className="refugio-detalles">
                                    <span className="refugio-ubicacion">
                                        📍 {refugio.ciudad}
                                        {refugio.comuna && `, ${refugio.comuna}`}
                                    </span>
                                    
                                    <span className="refugio-mascotas">
                                        🐾 {refugio.mascotas_disponibles} mascota{refugio.mascotas_disponibles !== 1 ? 's' : ''} disponible{refugio.mascotas_disponibles !== 1 ? 's' : ''}
                                    </span>
                                </div>

                                {refugio.telefono && (
                                    <span className="refugio-contacto">
                                        📞 {refugio.telefono}
                                    </span>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ListaRefugios;