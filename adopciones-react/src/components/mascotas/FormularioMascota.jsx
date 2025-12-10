import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import './Mascotas.css';

const FormularioMascota = ({ modoEdicion = false }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { usuario, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        nombre: '',
        especie: 'perro',
        raza: '',
        edad: 'adulto',
        edad_aproximada: '',
        sexo: 'macho',
        tamaño: 'mediano',
        descripcion: '',
        historia: '',
        vacunado: false,
        esterilizado: false,
        desparasitado: false,
        problemas_salud: '',
        color: '',
        peso: '',
        bueno_con_niños: false,
        bueno_con_perros: false,
        bueno_con_gatos: false,
        necesita_jardin: false,
        ciudad: usuario?.ciudad || '',
        comuna: usuario?.comuna || '',
        direccion: '',
        estado: 'disponible'
    });

    const [imagenes, setImagenes] = useState({
        foto_principal: null,
        foto_2: null,
        foto_3: null,
        foto_4: null
    });

    const [previews, setPreviews] = useState({
        foto_principal: null,
        foto_2: null,
        foto_3: null,
        foto_4: null
    });

    useEffect(() => {
        if (modoEdicion && id) {
            cargarMascota();
        }
    }, [id, modoEdicion]);

    const cargarMascota = async () => {
        try {
            const response = await axios.get(
                `http://127.0.0.1:8000/api/mascotas/${id}/`,
                {
                    headers: { Authorization: `Token ${token}` }
                }
            );
            
            const mascota = response.data;
            
            // Verificar que sea del refugio actual
            if (mascota.refugio.id !== usuario.id) {
                alert('No tienes permiso para editar esta mascota');
                navigate('/mis-mascotas');
                return;
            }

            setFormData({
                nombre: mascota.nombre,
                especie: mascota.especie,
                raza: mascota.raza || '',
                edad: mascota.edad,
                edad_aproximada: mascota.edad_aproximada || '',
                sexo: mascota.sexo,
                tamaño: mascota.tamaño,
                descripcion: mascota.descripcion,
                historia: mascota.historia || '',
                vacunado: mascota.vacunado,
                esterilizado: mascota.esterilizado,
                desparasitado: mascota.desparasitado,
                problemas_salud: mascota.problemas_salud || '',
                color: mascota.color || '',
                peso: mascota.peso || '',
                bueno_con_niños: mascota.bueno_con_niños,
                bueno_con_perros: mascota.bueno_con_perros,
                bueno_con_gatos: mascota.bueno_con_gatos,
                necesita_jardin: mascota.necesita_jardin,
                ciudad: mascota.ciudad,
                comuna: mascota.comuna || '',
                direccion: mascota.direccion || '',
                estado: mascota.estado
            });

            // Cargar previews de imágenes existentes
            if (mascota.foto_principal) {
                setPreviews(prev => ({
                    ...prev,
                    foto_principal: `http://127.0.0.1:8000${mascota.foto_principal}`
                }));
            }
        } catch (error) {
            console.error('Error al cargar mascota:', error);
            alert('Error al cargar la información de la mascota');
            navigate('/mis-mascotas');
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
        
        // Limpiar error del campo
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const handleImageChange = (e, campo) => {
        const file = e.target.files[0];
        if (file) {
            // Validar tamaño (máximo 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('La imagen no debe superar los 5MB');
                return;
            }

            // Validar tipo
            if (!file.type.startsWith('image/')) {
                alert('Solo se permiten archivos de imagen');
                return;
            }

            setImagenes({
                ...imagenes,
                [campo]: file
            });

            // Crear preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviews({
                    ...previews,
                    [campo]: reader.result
                });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const data = new FormData();
            
            Object.keys(formData).forEach(key => {
                if (formData[key] !== null && formData[key] !== '') {
                    data.append(key, formData[key]);
                }
            });

            Object.keys(imagenes).forEach(key => {
                if (imagenes[key]) {
                    data.append(key, imagenes[key]);
                }
            });

            let response;
            if (modoEdicion) {
                response = await axios.patch(
                    `http://127.0.0.1:8000/api/mascotas/${id}/actualizar/`,
                    data,
                    {
                        headers: {
                            Authorization: `Token ${token}`,
                            'Content-Type': 'multipart/form-data'
                        }
                    }
                );
            } else {
                response = await axios.post(
                    'http://127.0.0.1:8000/api/mascotas/crear/',
                    data,
                    {
                        headers: {
                            Authorization: `Token ${token}`,
                            'Content-Type': 'multipart/form-data'
                        }
                    }
                );
            }

            alert(modoEdicion ? 'Mascota actualizada exitosamente' : 'Mascota enviada para aprobación del administrador');
            navigate('/mis-mascotas');
        } catch (error) {
            console.error('Error:', error);
            if (error.response && error.response.data.errores) {
                setErrors(error.response.data.errores);
            } else {
                alert('Error al guardar la mascota. Por favor intenta nuevamente.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="formulario-container">
            <div className="formulario-header">
                <h1>{modoEdicion ? '✏️ Editar Mascota' : '➕ Publicar Nueva Mascota'}</h1>
                <button onClick={() => navigate('/mis-mascotas')} className="btn-cancelar">
                    Cancelar
                </button>
            </div>

            <form onSubmit={handleSubmit} className="formulario-mascota">
                {/* Información Básica */}
                <div className="form-section">
                    <h2>📋 Información Básica</h2>
                    
                    <div className="form-row">
                        <div className="form-group">
                            <label>Nombre *</label>
                            <input
                                type="text"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                className={errors.nombre ? 'error' : ''}
                                required
                            />
                            {errors.nombre && <span className="error-message">{errors.nombre}</span>}
                        </div>

                        <div className="form-group">
                            <label>Especie *</label>
                            <select
                                name="especie"
                                value={formData.especie}
                                onChange={handleChange}
                                required
                            >
                                <option value="perro">🐶 Perro</option>
                                <option value="gato">🐱 Gato</option>
                                <option value="otro">🐾 Otro</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Raza</label>
                            <input
                                type="text"
                                name="raza"
                                value={formData.raza}
                                onChange={handleChange}
                                placeholder="Ej: Labrador, Mestizo, etc."
                            />
                        </div>

                        <div className="form-group">
                            <label>Color</label>
                            <input
                                type="text"
                                name="color"
                                value={formData.color}
                                onChange={handleChange}
                                placeholder="Ej: Negro, Café, Blanco"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Edad *</label>
                            <select
                                name="edad"
                                value={formData.edad}
                                onChange={handleChange}
                                required
                            >
                                <option value="cachorro">Cachorro (0-1 año)</option>
                                <option value="adulto">Adulto (1-7 años)</option>
                                <option value="senior">Senior (7+ años)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Edad Aproximada (años)</label>
                            <input
                                type="number"
                                name="edad_aproximada"
                                value={formData.edad_aproximada}
                                onChange={handleChange}
                                min="0"
                                max="20"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Sexo *</label>
                            <select
                                name="sexo"
                                value={formData.sexo}
                                onChange={handleChange}
                                required
                            >
                                <option value="macho">♂️ Macho</option>
                                <option value="hembra">♀️ Hembra</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Tamaño *</label>
                            <select
                                name="tamaño"
                                value={formData.tamaño}
                                onChange={handleChange}
                                required
                            >
                                <option value="pequeño">Pequeño</option>
                                <option value="mediano">Mediano</option>
                                <option value="grande">Grande</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Peso (kg)</label>
                            <input
                                type="number"
                                name="peso"
                                value={formData.peso}
                                onChange={handleChange}
                                min="0"
                                step="0.1"
                            />
                        </div>
                    </div>
                </div>

                {/* Descripción */}
                <div className="form-section">
                    <h2>📝 Descripción</h2>
                    
                    <div className="form-group">
                        <label>Descripción *</label>
                        <textarea
                            name="descripcion"
                            value={formData.descripcion}
                            onChange={handleChange}
                            rows="4"
                            className={errors.descripcion ? 'error' : ''}
                            placeholder="Describe a la mascota (personalidad, características, etc.)"
                            required
                        />
                        <small>Mínimo 20 caracteres. No incluyas términos de venta.</small>
                        {errors.descripcion && <span className="error-message">{errors.descripcion}</span>}
                    </div>

                    <div className="form-group">
                        <label>Historia</label>
                        <textarea
                            name="historia"
                            value={formData.historia}
                            onChange={handleChange}
                            rows="3"
                            placeholder="Cuenta la historia de cómo llegó al refugio (opcional)"
                        />
                    </div>
                </div>

                {/* Salud */}
                <div className="form-section">
                    <h2>🏥 Estado de Salud</h2>
                    
                    <div className="form-checkboxes">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="vacunado"
                                checked={formData.vacunado}
                                onChange={handleChange}
                            />
                            ✅ Vacunado
                        </label>

                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="esterilizado"
                                checked={formData.esterilizado}
                                onChange={handleChange}
                            />
                            ✅ Esterilizado/Castrado
                        </label>

                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="desparasitado"
                                checked={formData.desparasitado}
                                onChange={handleChange}
                            />
                            ✅ Desparasitado
                        </label>
                    </div>

                    <div className="form-group">
                        <label>Problemas de Salud o Consideraciones Especiales</label>
                        <textarea
                            name="problemas_salud"
                            value={formData.problemas_salud}
                            onChange={handleChange}
                            rows="2"
                            placeholder="Ej: Necesita medicación diaria, alergias, etc."
                        />
                    </div>
                </div>

                {/* Comportamiento */}
                <div className="form-section">
                    <h2>🎯 Comportamiento</h2>
                    
                    <div className="form-checkboxes">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="bueno_con_niños"
                                checked={formData.bueno_con_niños}
                                onChange={handleChange}
                            />
                            👶 Bueno con niños
                        </label>

                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="bueno_con_perros"
                                checked={formData.bueno_con_perros}
                                onChange={handleChange}
                            />
                            🐶 Bueno con perros
                        </label>

                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="bueno_con_gatos"
                                checked={formData.bueno_con_gatos}
                                onChange={handleChange}
                            />
                            🐱 Bueno con gatos
                        </label>

                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="necesita_jardin"
                                checked={formData.necesita_jardin}
                                onChange={handleChange}
                            />
                            🏡 Necesita jardín
                        </label>
                    </div>
                </div>

                {/* Ubicación */}
                <div className="form-section">
                    <h2>📍 Ubicación</h2>
                    
                    <div className="form-row">
                        <div className="form-group">
                            <label>Ciudad *</label>
                            <input
                                type="text"
                                name="ciudad"
                                value={formData.ciudad}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Comuna</label>
                            <input
                                type="text"
                                name="comuna"
                                value={formData.comuna}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Dirección (opcional)</label>
                        <input
                            type="text"
                            name="direccion"
                            value={formData.direccion}
                            onChange={handleChange}
                            placeholder="Dirección del refugio"
                        />
                    </div>
                </div>

                {/* Imágenes */}
                <div className="form-section">
                    <h2>📷 Imágenes</h2>
                    <p className="form-hint">Sube fotos claras de la mascota. La primera será la foto principal.</p>
                    
                    <div className="imagenes-grid">
                        {['foto_principal', 'foto_2', 'foto_3', 'foto_4'].map((campo, index) => (
                            <div key={campo} className="imagen-upload">
                                <label>
                                    {index === 0 ? 'Foto Principal *' : `Foto ${index + 1}`}
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleImageChange(e, campo)}
                                    className="file-input"
                                />
                                {previews[campo] && (
                                    <div className="image-preview">
                                        <img src={previews[campo]} alt={`Preview ${index + 1}`} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Estado */}
                {modoEdicion && (
                    <div className="form-section">
                        <h2>📊 Estado</h2>
                        <div className="form-group">
                            <label>Estado de la publicación</label>
                            <select
                                name="estado"
                                value={formData.estado}
                                onChange={handleChange}
                            >
                                <option value="disponible">✅ Disponible</option>
                                <option value="reservado">⏳ Reservado</option>
                                <option value="adoptado">💚 Adoptado</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* Botones */}
                <div className="form-actions">
                    <button
                        type="button"
                        onClick={() => navigate('/mis-mascotas')}
                        className="btn-secondary"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary"
                    >
                        {loading ? 'Guardando...' : modoEdicion ? 'Actualizar Mascota' : 'Publicar Mascota'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FormularioMascota;