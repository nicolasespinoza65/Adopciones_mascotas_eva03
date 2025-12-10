import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ children, rolesPermitidos }) => {
    const { isAuthenticated, usuario } = useAuth();

    // Si no está autenticado, redirigir al login
    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    // verificar si el usuario tiene el rol correcto
    if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
        
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;