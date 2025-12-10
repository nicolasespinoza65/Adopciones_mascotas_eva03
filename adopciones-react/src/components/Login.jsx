import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './Auth.css';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setErrors({});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        try {
            const response = await axios.post('http://127.0.0.1:8000/api/usuarios/login/', formData);
            login(response.data.token, response.data.usuario);
            // Mensaje de bienvenida
            alert(`¡Bienvenido ${response.data.usuario.first_name || response.data.usuario.username}!`);
            // Redirigir según el rol
            if (response.data.usuario.rol === 'administrador') {
                navigate('/admin-dashboard');
            } else if (response.data.usuario.rol === 'refugio') {
                navigate('/mis-mascotas');
            } else {
                navigate('/');
            }
            
        } catch (error) {
            if (error.response && error.response.data.errores) {
                setErrors(error.response.data.errores);
            } else {
                setErrors({ general: 'Error al iniciar sesión. Por favor verifica tus credenciales.' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Iniciar Sesión</h2>
                <p className="auth-subtitle">Accede a tu cuenta de adopción de mascotas</p>

                <form onSubmit={handleSubmit} className="auth-form">
                    {errors.general && (
                        <div className="alert alert-error">
                            {errors.general}
                        </div>
                    )}

                    <div className="form-group">
                        <label>Nombre de Usuario</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className={`form-control ${errors.username ? 'error' : ''}`}
                            placeholder="Ingresa tu usuario"
                            required
                        />
                        {errors.username && <span className="error-message">{errors.username}</span>}
                    </div>

                    <div className="form-group">
                        <label>Contraseña</label>
                        <div className="password-input">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className={`form-control ${errors.password ? 'error' : ''}`}
                                placeholder="Ingresa tu contraseña"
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
                    </div>

                    <div className="form-group-checkbox">
                        <input type="checkbox" id="remember" />
                        <label htmlFor="remember">Recordar mi sesión</label>
                    </div>

                    <button 
                        type="submit" 
                        className="btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                    </button>

                    <div className="auth-links">
                        <Link to="/recuperar-password" className="forgot-password">
                            ¿Olvidaste tu contraseña?
                        </Link>
                        <p className="auth-link">
                            ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;