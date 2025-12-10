import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './components/Login';
import Register from './components/Register';
import Navbar from './components/Navbar';
import ListaMascotas from './components/mascotas/ListaMascotas';
import DetalleMascota from './components/mascotas/DetalleMascota';
import FormularioMascota from './components/mascotas/FormularioMascota';
import MisMascotas from './components/mascotas/MisMascotas';
import MisSolicitudes from './components/mascotas/MisSolicitudes';
import ListaRefugios from './components/Refugios/ListaRefugios';
import DetalleRefugio from './components/Refugios/DetalleRefugio';
import AdminDashboard from './components/admin/AdminDashboard';
import Perfil from './components/Perfil';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            {/* Ruta principal*/}
            <Route path="/" element={<ListaMascotas />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />

            {/* Rutas de refugio - publicas */}
            <Route path="/refugios" element={<ListaRefugios />} />
            <Route path="/refugios/:id" element={<DetalleRefugio />} />

            {/* Rutas de Mascotas - publicas */}
            <Route path="/mascotas" element={<ListaMascotas />} />
            <Route path="/mascotas/:id" element={<DetalleMascota />} />

            {/* Rutas protegidas - Solo usuarios autenticados */}
            <Route 
              path="/perfil" 
              element={
                <ProtectedRoute>
                  <Perfil />
                </ProtectedRoute>
              } 
            />

            {/* Rutas protegidas - Solo refugios */}
            <Route 
              path="/mis-mascotas" 
              element={
                <ProtectedRoute rolesPermitidos={['refugio']}>
                  <MisMascotas />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/publicar-mascota" 
              element={
                <ProtectedRoute rolesPermitidos={['refugio']}>
                  <FormularioMascota />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/editar-mascota/:id" 
              element={
                <ProtectedRoute rolesPermitidos={['refugio']}>
                  <FormularioMascota modoEdicion={true} />
                </ProtectedRoute>
              } 
            />

            {/* Rutas protegidas - Solo adoptantes */}
            <Route 
              path="/mis-solicitudes" 
              element={
                <ProtectedRoute rolesPermitidos={['adoptante']}>
                  <MisSolicitudes />
                </ProtectedRoute>
              } 
            />

            {/* Rutas protegidas - Solo administradores */}
            <Route 
              path="/admin-dashboard" 
              element={
                <ProtectedRoute rolesPermitidos={['administrador']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Ruta 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
