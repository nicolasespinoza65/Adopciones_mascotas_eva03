import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { isAuthenticated, usuario, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    🐾 AdopMascotas
                </Link>

                <ul className="navbar-menu">
                    <li><Link to="/">Mascotas</Link></li>
                    <li><Link to="/refugios">Refugios</Link></li>
                    
                    {isAuthenticated() ? (
                        <>
                            <li><Link to="/perfil">Mi Perfil</Link></li>
                            
                            {/* Menú para adoptantes */}
                            {usuario.rol === 'adoptante' && (
                                <li><Link to="/mis-solicitudes">Mis Solicitudes</Link></li>
                            )}
                            
                            {/* Menú para refugios */}
                            {usuario.rol === 'refugio' && (
                                <>
                                    <li><Link to="/mis-mascotas">Mis Mascotas</Link></li>
                                    <li><Link to="/publicar-mascota" className="btn-publicar">Publicar</Link></li>
                                </>
                            )}
                            
                            {/* Menú para administradores */}
                            {usuario.rol === 'administrador' && (
                                <li><Link to="/admin-dashboard">Administración</Link></li>
                            )}
                            
                            <li className="user-info">
                                <span>Hola, {usuario.first_name || usuario.username}</span>
                            </li>
                            
                            <li>
                                <button onClick={handleLogout} className="btn-logout">
                                    Cerrar Sesión
                                </button>
                            </li>
                        </>
                    ) : (
                        <>
                            <li><Link to="/login" className="btn-login">Iniciar Sesión</Link></li>
                            <li><Link to="/registro" className="btn-register">Registrarse</Link></li>
                        </>
                    )}
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;