import React, { useState } from 'react';
import axios from 'axios';
import './ModalSolicitud.css';

const ModalSolicitud = ({ mascota, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        mensaje: '',
        telefono_contacto: '',
        direccion_completa: '',
        experiencia_mascotas: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            
            const response = await axios.post(
                'http://127.0.0.1:8000/api/mascotas/solicitudes/crear/',
                {
                    mascota: mascota.id,
                    ...formData
                },
                {
                    headers: {
                        'Authorization': `Token ${token}`
                    }
                }
            );

            onSuccess(response.data.mensaje);
            onClose();
        } catch (error) {
            console.error('Error al enviar solicitud:', error);
            
            if (error.response?.data?.errores) {
                const errores = error.response.data.errores;
                let mensajeError = 'Error al enviar la solicitud:\n';
                
                Object.keys(errores).forEach(key => {
                    mensajeError += `${errores[key]}\n`;
                });
                
                alert(mensajeError);
            } else {
                alert(error.response?.data?.error || 'Error al enviar la solicitud');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>×</button>
                
                <div className="modal-header">
                    <h2>💌 Solicitar Adopción</h2>
                    <p>¿Quieres adoptar a <strong>{mascota.nombre}</strong>?</p>
                </div>

                <form onSubmit={handleSubmit} className="solicitud-form">
                    <div className="form-group">
                        <label>Teléfono de contacto *</label>
                        <input
                            type="tel"
                            name="telefono_contacto"
                            value={formData.telefono_contacto}
                            onChange={handleChange}
                            placeholder="+56 9 1234 5678"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Dirección completa *</label>
                        <textarea
                            name="direccion_completa"
                            value={formData.direccion_completa}
                            onChange={handleChange}
                            rows="3"
                            placeholder="Calle, número, comuna, ciudad..."
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Experiencia con mascotas</label>
                        <textarea
                            name="experiencia_mascotas"
                            value={formData.experiencia_mascotas}
                            onChange={handleChange}
                            rows="3"
                            placeholder="Cuéntanos sobre tu experiencia con mascotas..."
                        />
                    </div>

                    <div className="form-group">
                        <label>Mensaje para el refugio</label>
                        <textarea
                            name="mensaje"
                            value={formData.mensaje}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Cuéntale al refugio por qué quieres adoptar a esta mascota..."
                        />
                    </div>

                    <div className="modal-actions">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="btn-cancelar"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="btn-enviar"
                            disabled={loading}
                        >
                            {loading ? 'Enviando...' : '💌 Enviar Solicitud'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModalSolicitud;