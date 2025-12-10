import React from 'react';

const FiltrosMascotas = ({ filtros, onFiltroChange, onLimpiar }) => {
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        onFiltroChange({
            ...filtros,
            [name]: value
        });
    };

    return (
        <div className="filtros-container">
            <div className="filtros-grid">
                {/* Búsqueda por nombre */}
                <div className="filtro-item filtro-buscar">
                    <input
                        type="text"
                        name="buscar"
                        value={filtros.buscar}
                        onChange={handleChange}
                        placeholder="🔍 Buscar por nombre..."
                        className="filtro-input"
                    />
                </div>

                {/* Especie */}
                <div className="filtro-item">
                    <select
                        name="especie"
                        value={filtros.especie}
                        onChange={handleChange}
                        className="filtro-select"
                    >
                        <option value="">Todas las especies</option>
                        <option value="perro">🐶 Perro</option>
                        <option value="gato">🐱 Gato</option>
                        <option value="otro">🐾 Otro</option>
                    </select>
                </div>

                {/* Edad */}
                <div className="filtro-item">
                    <select
                        name="edad"
                        value={filtros.edad}
                        onChange={handleChange}
                        className="filtro-select"
                    >
                        <option value="">Todas las edades</option>
                        <option value="cachorro">Cachorro (0-1 año)</option>
                        <option value="adulto">Adulto (1-7 años)</option>
                        <option value="senior">Senior (7+ años)</option>
                    </select>
                </div>

                {/* Sexo */}
                <div className="filtro-item">
                    <select
                        name="sexo"
                        value={filtros.sexo}
                        onChange={handleChange}
                        className="filtro-select"
                    >
                        <option value="">Ambos sexos</option>
                        <option value="macho">Macho</option>
                        <option value="hembra">Hembra</option>
                    </select>
                </div>

                {/* Tamaño */}
                <div className="filtro-item">
                    <select
                        name="tamaño"
                        value={filtros.tamaño}
                        onChange={handleChange}
                        className="filtro-select"
                    >
                        <option value="">Todos los tamaños</option>
                        <option value="pequeño">Pequeño</option>
                        <option value="mediano">Mediano</option>
                        <option value="grande">Grande</option>
                    </select>
                </div>

                {/* Ciudad */}
                <div className="filtro-item">
                    <input
                        type="text"
                        name="ciudad"
                        value={filtros.ciudad}
                        onChange={handleChange}
                        placeholder="📍 Ciudad"
                        className="filtro-input"
                    />
                </div>

                {/* Botón limpiar */}
                <div className="filtro-item">
                    <button 
                        onClick={onLimpiar}
                        className="btn-limpiar"
                    >
                        🔄 Limpiar filtros
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FiltrosMascotas;