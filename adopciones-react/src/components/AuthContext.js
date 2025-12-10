import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Cargar usuario y token del localStorage al iniciar
        const tokenGuardado = localStorage.getItem('token');
        const usuarioGuardado = localStorage.getItem('usuario');

        if (tokenGuardado && usuarioGuardado) {
            setToken(tokenGuardado);
            setUsuario(JSON.parse(usuarioGuardado));
            // Configurar axios para incluir el token en todas las peticiones
            axios.defaults.headers.common['Authorization'] = `Token ${tokenGuardado}`;
        }
        setLoading(false);
    }, []);

    const login = (token, usuario) => {
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuario));
        setToken(token);
        setUsuario(usuario);
        axios.defaults.headers.common['Authorization'] = `Token ${token}`;
    };

    const logout = async () => {
        try {
            // Llamar al endpoint de logout en el backend
            await axios.post('http://127.0.0.1:8000/api/usuarios/logout/');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        } finally {
            // Limpiar localStorage y estado
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
            setToken(null);
            setUsuario(null);
            delete axios.defaults.headers.common['Authorization'];
        }
    };

    const actualizarUsuario = (usuarioActualizado) => {
        localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
        setUsuario(usuarioActualizado);
    };

    const isAuthenticated = () => {
        return token !== null && usuario !== null;
    };

    const isAdmin = () => {
        return usuario?.rol === 'administrador';
    };

    const isRefugio = () => {
        return usuario?.rol === 'refugio';
    };

    const isAdoptante = () => {
        return usuario?.rol === 'adoptante';
    };

    const value = {
        usuario,
        token,
        loading,
        login,
        logout,
        actualizarUsuario,
        isAuthenticated,
        isAdmin,
        isRefugio,
        isAdoptante
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};