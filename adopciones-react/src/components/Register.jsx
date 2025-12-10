import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        password_confirm: '',
        first_name: '',
        last_name: '',
        rol: 'adoptante',
        telefono: '',
        direccion: '',
        ciudad: '',
        comuna: '',
        nombre_institucion: '',
        descripcion: ''
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Limpiar error del campo cuando el usuario empiece a escribir
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const response = await axios.post('http://127.0.0.1:8000/api/usuarios/registro/', formData);
            
            // Guardar token en localStorage
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('usuario', JSON.stringify(response.data.usuario));
            
            // Redirigir al dashboard o home
            alert('¡Registro exitoso!');
            navigate('/');
            
        } catch (error) {
            if (error.response && error.response.data.errores) {
                setErrors(error.response.data.errores);
            } else {
                alert('Error al registrar usuario. Por favor intenta nuevamente.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Registro de Usuario</h2>
                <p className="auth-subtitle">Crea tu cuenta para adoptar mascotas</p>

                <form onSubmit={handleSubmit} className="auth-form">
                    {/* Tipo de Usuario */}
                    <div className="form-group">
                        <label>Tipo de Usuario *</label>
                        <select 
                            name="rol" 
                            value={formData.rol} 
                            onChange={handleChange}
                            className="form-control"
                        >
                            <option value="adoptante">Adoptante</option>
                            <option value="refugio">Refugio</option>
                        </select>
                    </div>

                    {/* Nombre de usuario */}
                    <div className="form-group">
                        <label>Nombre de Usuario *</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className={`form-control ${errors.username ? 'error' : ''}`}
                            required
                        />
                        {errors.username && <span className="error-message">{errors.username}</span>}
                    </div>

                    {/* Email */}
                    <div className="form-group">
                        <label>Correo Electrónico *</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={`form-control ${errors.email ? 'error' : ''}`}
                            required
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>

                    {/* Nombre y Apellido */}
                    <div className="form-row">
                        <div className="form-group">
                            <label>Nombre</label>
                            <input
                                type="text"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                className="form-control"
                            />
                        </div>
                        <div className="form-group">
                            <label>Apellido</label>
                            <input
                                type="text"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                className="form-control"
                            />
                        </div>
                    </div>

                    {/* Contraseña */}
                    <div className="form-group">
                        <label>Contraseña *</label>
                        <div className="password-input">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className={`form-control ${errors.password ? 'error' : ''}`}
                                required
                            />
                            <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)}
                                className="toggle-password"
                            >
                                {showPassword ? '👁️' : '👁️‍🗨️'}
                            </button>
                        </div>
                        {errors.password && <span className="error-message">{errors.password}</span>}
                        <small>Mínimo 8 caracteres, una mayúscula, una minúscula y un número</small>
                    </div>

                    {/* Confirmar Contraseña */}
                    <div className="form-group">
                        <label>Confirmar Contraseña *</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password_confirm"
                            value={formData.password_confirm}
                            onChange={handleChange}
                            className={`form-control ${errors.password_confirm ? 'error' : ''}`}
                            required
                        />
                        {errors.password_confirm && <span className="error-message">{errors.password_confirm}</span>}
                    </div>

                    {/* Campos adicionales para Refugio */}
                    {formData.rol === 'refugio' && (
                        <>
                            <div className="form-group">
                                <label>Nombre de la Institución *</label>
                                <input
                                    type="text"
                                    name="nombre_institucion"
                                    value={formData.nombre_institucion}
                                    onChange={handleChange}
                                    className={`form-control ${errors.nombre_institucion ? 'error' : ''}`}
                                    required
                                />
                                {errors.nombre_institucion && <span className="error-message">{errors.nombre_institucion}</span>}
                            </div>

                            <div className="form-group">
                                <label>Descripción</label>
                                <textarea
                                    name="descripcion"
                                    value={formData.descripcion}
                                    onChange={handleChange}
                                    className="form-control"
                                    rows="3"
                                />
                            </div>
                        </>
                    )}

                    {/* Teléfono */}
                    <div className="form-group">
                        <label>Teléfono</label>
                        <input
                            type="tel"
                            name="telefono"
                            value={formData.telefono}
                            onChange={handleChange}
                            className="form-control"
                        />
                    </div>

                    {/* Dirección */}
                    <div className="form-group">
                        <label>Dirección</label>
                        <input
                            type="text"
                            name="direccion"
                            value={formData.direccion}
                            onChange={handleChange}
                            className="form-control"
                        />
                    </div>

                    {/* Ciudad y Comuna */}
                    <div className="form-row">
                        <div className="form-group">
                            <label>Ciudad</label>
                            <input
                                type="text"
                                name="ciudad"
                                value={formData.ciudad}
                                onChange={handleChange}
                                className="form-control"
                            />
                        </div>
                        <div className="form-group">
                            <label>Comuna</label>
                            <input
                                type="text"
                                name="comuna"
                                value={formData.comuna}
                                onChange={handleChange}
                                className="form-control"
                            />
                        </div>
                    </div>

                    {/* Botón de envío */}
                    <button 
                        type="submit" 
                        className="btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Registrando...' : 'Registrarse'}
                    </button>

                    <p className="auth-link">
                        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;