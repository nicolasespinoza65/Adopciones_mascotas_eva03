import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import ModalSolicitud from './ModalSolicitud';
import './Mascotas.css';

const DetalleMascota = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, usuario } = useAuth();
    const [mascota, setMascota] = useState(null);
    const [loading, setLoading] = useState(true);
    const [imagenActual, setImagenActual] = useState(0);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

    useEffect(() => {
        cargarMascota();
    }, [id]);

    const cargarMascota = async () => {
        try {
            const response = await axios.get(`http://127.0.0.1:8000/api/mascotas/${id}/`);
            setMascota(response.data);
        } catch (error) {
            console.error('Error al cargar mascota:', error);
            alert('No se pudo cargar la información de la mascota');
            navigate('/mascotas');
        } finally {
            setLoading(false);
        }
    };

    const handleContactar = () => {
        if (!isAuthenticated()) {
            alert('Debes iniciar sesión para solicitar una adopción');
            navigate('/login');
            return;
        }
        
        // Verificar que sea un adoptante
        if (usuario.rol !== 'adoptante') {
            alert('Solo los adoptantes pueden solicitar adopciones');
            return;
        }
        
        setMostrarModal(true);
    };

    const handleSolicitudExitosa = (mensajeTexto) => {
        setMensaje({ tipo: 'success', texto: mensajeTexto });
        setTimeout(() => {
            setMensaje({ tipo: '', texto: '' });
        }, 5000);
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Cargando información...</p>
            </div>
        );
    }

    if (!mascota) {
        return <div>Mascota no encontrada</div>;
    }

    const imagenes = [
        mascota.foto_principal,
        mascota.foto_2,
        mascota.foto_3,
        mascota.foto_4
    ].filter(foto => foto);

    return (
        <div className="detalle-container">
            <button onClick={() => navigate('/mascotas')} className="btn-volver">
                ← Volver al listado
            </button>

            {mensaje.texto && (
                <div className={`mensaje-flotante ${mensaje.tipo}`}>
                    {mensaje.tipo === 'success' ? '✅' : '❌'} {mensaje.texto}
                </div>
            )}

            <div className="detalle-grid">
                {/* Galería de imágenes */}
                <div className="detalle-galeria">
                    <div className="imagen-principal">
                        <img 
                            src={imagenes[imagenActual] 
                                ? `http://127.0.0.1:8000${imagenes[imagenActual]}`
                                : 'https://via.placeholder.com/600x400?text=Sin+foto'
                            } 
                            alt={mascota.nombre} 
                        />
                    </div>
                    
                    {imagenes.length > 1 && (
                        <div className="imagenes-miniaturas">
                            {imagenes.map((img, index) => (
                                <img
                                    key={index}
                                    src={`http://127.0.0.1:8000${img}`}
                                    alt={`${mascota.nombre} ${index + 1}`}
                                    className={imagenActual === index ? 'activa' : ''}
                                    onClick={() => setImagenActual(index)}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Información principal */}
                <div className="detalle-info">
                    <div className="detalle-header">
                        <h1>{mascota.nombre}</h1>
                        <span className={`estado-badge ${mascota.estado}`}>
                            {mascota.estado}
                        </span>
                    </div>

                    <div className="caracteristicas-principales">
                        <div className="caracteristica">
                            <span className="icono">🐾</span>
                            <div>
                                <strong>Especie</strong>
                                <p>{mascota.especie}</p>
                            </div>
                        </div>
                        <div className="caracteristica">
                            <span className="icono">📅</span>
                            <div>
                                <strong>Edad</strong>
                                <p>{mascota.edad}</p>
                            </div>
                        </div>
                        <div className="caracteristica">
                            <span className="icono">{mascota.sexo === 'macho' ? '♂️' : '♀️'}</span>
                            <div>
                                <strong>Sexo</strong>
                                <p>{mascota.sexo}</p>
                            </div>
                        </div>
                        <div className="caracteristica">
                            <span className="icono">📏</span>
                            <div>
                                <strong>Tamaño</strong>
                                <p>{mascota.tamaño}</p>
                            </div>
                        </div>
                    </div>

                    {mascota.raza && (
                        <div className="info-item">
                            <strong>Raza:</strong> {mascota.raza}
                        </div>
                    )}

                    {mascota.color && (
                        <div className="info-item">
                            <strong>Color:</strong> {mascota.color}
                        </div>
                    )}

                    {mascota.peso && (
                        <div className="info-item">
                            <strong>Peso:</strong> {mascota.peso} kg
                        </div>
                    )}

                    {/* Salud */}
                    <div className="info-section">
                        <h3>🏥 Estado de Salud</h3>
                        <div className="checks-grid">
                            <div className={`check-item ${mascota.vacunado ? 'si' : 'no'}`}>
                                {mascota.vacunado ? '✅' : '❌'} Vacunado
                            </div>
                            <div className={`check-item ${mascota.esterilizado ? 'si' : 'no'}`}>
                                {mascota.esterilizado ? '✅' : '❌'} Esterilizado
                            </div>
                            <div className={`check-item ${mascota.desparasitado ? 'si' : 'no'}`}>
                                {mascota.desparasitado ? '✅' : '❌'} Desparasitado
                            </div>
                        </div>
                        {mascota.problemas_salud && (
                            <div className="alerta-salud">
                                <strong>⚠️ Consideraciones:</strong>
                                <p>{mascota.problemas_salud}</p>
                            </div>
                        )}
                    </div>

                    {/* Botón de contacto */}
                    {mascota.estado === 'disponible' && (
                        <button onClick={handleContactar} className="btn-contactar">
                            💌 Solicitar Adopción
                        </button>
                    )}
                </div>
            </div>

            {/* Descripción completa */}
            <div className="detalle-descripcion">
                <h2>📝 Sobre {mascota.nombre}</h2>
                <p>{mascota.descripcion}</p>
                
                {mascota.historia && (
                    <>
                        <h3>📖 Su Historia</h3>
                        <p>{mascota.historia}</p>
                    </>
                )}
            </div>

            {/* Comportamiento */}
            <div className="detalle-comportamiento">
                <h2>🎯 Comportamiento</h2>
                <div className="comportamiento-grid">
                    <div className={`comp-item ${mascota.bueno_con_niños ? 'positivo' : 'negativo'}`}>
                        {mascota.bueno_con_niños ? '✅' : '❌'} Bueno con niños
                    </div>
                    <div className={`comp-item ${mascota.bueno_con_perros ? 'positivo' : 'negativo'}`}>
                        {mascota.bueno_con_perros ? '✅' : '❌'} Bueno con perros
                    </div>
                    <div className={`comp-item ${mascota.bueno_con_gatos ? 'positivo' : 'negativo'}`}>
                        {mascota.bueno_con_gatos ? '✅' : '❌'} Bueno con gatos
                    </div>
                    <div className={`comp-item ${mascota.necesita_jardin ? 'necesario' : 'opcional'}`}>
                        {mascota.necesita_jardin ? '🏡' : '🏢'} {mascota.necesita_jardin ? 'Necesita jardín' : 'Apto para departamento'}
                    </div>
                </div>
            </div>

            {/* Información del refugio */}
            <div className="detalle-refugio">
                <h2>🏠 Refugio</h2>
                <div className="refugio-info">
                    <h3>{mascota.refugio.nombre_institucion || mascota.refugio.username}</h3>
                    <p>📍 {mascota.ciudad}{mascota.comuna ? `, ${mascota.comuna}` : ''}</p>
                    {mascota.refugio.descripcion && (
                        <p>{mascota.refugio.descripcion}</p>
                    )}
                </div>
            </div>

            {/* Modal de solicitud */}
            {mostrarModal && (
                <ModalSolicitud
                    mascota={mascota}
                    onClose={() => setMostrarModal(false)}
                    onSuccess={handleSolicitudExitosa}
                />
            )}
        </div>
    );
};

export default DetalleMascota;