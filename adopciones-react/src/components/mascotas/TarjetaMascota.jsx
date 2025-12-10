import React from 'react';
import { Link } from 'react-router-dom';

const TarjetaMascota = ({ mascota }) => {
    
    const getIconoEspecie = (especie) => {
        switch(especie) {
            case 'perro': return '🐶';
            case 'gato': return '🐱';
            default: return '🐾';
        }
    };

    const getIconoEdad = (edad) => {
        switch(edad) {
            case 'cachorro': return '🍼';
            case 'adulto': return '⭐';
            case 'senior': return '👴';
            default: return '📅';
        }
    };

    const getIconoSexo = (sexo) => {
        return sexo === 'macho' ? '♂️' : '♀️';
    };

    const imagenUrl = mascota.foto_principal 
        ? `http://127.0.0.1:8000${mascota.foto_principal}`
        : 'https://via.placeholder.com/300x200?text=Sin+foto';

    return (
        <Link to={`/mascotas/${mascota.id}`} className="tarjeta-mascota">
            <div className="tarjeta-imagen">
                <img src={imagenUrl} alt={mascota.nombre} />
                <div className="tarjeta-estado">
                    {mascota.estado === 'disponible' ? '✅ Disponible' : '⏳ Reservado'}
                </div>
            </div>
            
            <div className="tarjeta-contenido">
                <h3>{mascota.nombre}</h3>
                
                <div className="tarjeta-info">
                    <span className="info-badge">
                        {getIconoEspecie(mascota.especie)} {mascota.especie}
                    </span>
                    <span className="info-badge">
                        {getIconoEdad(mascota.edad)} {mascota.edad}
                    </span>
                    <span className="info-badge">
                        {getIconoSexo(mascota.sexo)} {mascota.sexo}
                    </span>
                </div>

                {mascota.raza && (
                    <p className="tarjeta-raza">Raza: {mascota.raza}</p>
                )}

                <p className="tarjeta-descripcion">
                    {mascota.descripcion.substring(0, 80)}
                    {mascota.descripcion.length > 80 ? '...' : ''}
                </p>

                <div className="tarjeta-ubicacion">
                    📍 {mascota.ciudad}{mascota.comuna ? `, ${mascota.comuna}` : ''}
                </div>

                {mascota.refugio_nombre && (
                    <div className="tarjeta-refugio">
                        🏠 {mascota.refugio_nombre}
                    </div>
                )}
            </div>
        </Link>
    );
};

export default TarjetaMascota;