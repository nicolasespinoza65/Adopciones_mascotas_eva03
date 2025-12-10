import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TarjetaMascota from './TarjetaMascota';
import FiltrosMascotas from './FiltrosMascotas';
import './Mascotas.css';

const ListaMascotas = () => {
    const [mascotas, setMascotas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtros, setFiltros] = useState({
        especie: '',
        edad: '',
        sexo: '',
        tamaño: '',
        ciudad: '',
        buscar: ''
    });
    const [totalMascotas, setTotalMascotas] = useState(0);
    const [paginaActual, setPaginaActual] = useState(1);

    useEffect(() => {
        cargarMascotas();
    }, [filtros, paginaActual]);

    const cargarMascotas = async () => {
        setLoading(true);
        try {
            
            const params = new URLSearchParams();
            
            if (filtros.especie) params.append('especie', filtros.especie);
            if (filtros.edad) params.append('edad', filtros.edad);
            if (filtros.sexo) params.append('sexo', filtros.sexo);
            if (filtros.tamaño) params.append('tamaño', filtros.tamaño);
            if (filtros.ciudad) params.append('ciudad', filtros.ciudad);
            if (filtros.buscar) params.append('buscar', filtros.buscar);
            params.append('page', paginaActual);

            const response = await axios.get(
                `http://127.0.0.1:8000/api/mascotas/?${params.toString()}`
            );

            setMascotas(response.data.results);
            setTotalMascotas(response.data.count);
        } catch (error) {
            console.error('Error al cargar mascotas:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFiltroChange = (nuevosFiltros) => {
        setFiltros(nuevosFiltros);
        setPaginaActual(1); 
    };

    const limpiarFiltros = () => {
        setFiltros({
            especie: '',
            edad: '',
            sexo: '',
            tamaño: '',
            ciudad: '',
            buscar: ''
        });
        setPaginaActual(1);
    };

    return (
        <div className="mascotas-container">
            <div className="mascotas-header">
                <h1>🐾 Mascotas en Adopción</h1>
                <p>Encuentra a tu compañero perfecto</p>
            </div>

            <FiltrosMascotas 
                filtros={filtros}
                onFiltroChange={handleFiltroChange}
                onLimpiar={limpiarFiltros}
            />

            <div className="mascotas-info">
                <p>{totalMascotas} mascota{totalMascotas !== 1 ? 's' : ''} encontrada{totalMascotas !== 1 ? 's' : ''}</p>
            </div>

            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Cargando mascotas...</p>
                </div>
            ) : mascotas.length === 0 ? (
                <div className="no-results">
                    <h3>😿 No se encontraron mascotas</h3>
                    <p>Intenta cambiar los filtros de búsqueda</p>
                    <button onClick={limpiarFiltros} className="btn-primary">
                        Limpiar filtros
                    </button>
                </div>
            ) : (
                <>
                    <div className="mascotas-grid">
                        {mascotas.map(mascota => (
                            <TarjetaMascota key={mascota.id} mascota={mascota} />
                        ))}
                    </div>

                    {/* Paginación simple */}
                    {totalMascotas > 12 && (
                        <div className="paginacion">
                            <button 
                                onClick={() => setPaginaActual(prev => Math.max(1, prev - 1))}
                                disabled={paginaActual === 1}
                                className="btn-paginacion"
                            >
                                ← Anterior
                            </button>
                            <span>Página {paginaActual}</span>
                            <button 
                                onClick={() => setPaginaActual(prev => prev + 1)}
                                disabled={mascotas.length < 12}
                                className="btn-paginacion"
                            >
                                Siguiente →
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ListaMascotas;