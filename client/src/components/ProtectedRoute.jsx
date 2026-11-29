import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Componente ProtectedRoute
 * Protege rutas privadas (como /perfil y /mis-pedidos) verificando la sesión en AuthContext.
 * Si el usuario no está autenticado, redirige a /login guardando la ubicación de origen.
 */
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, isLoading, loading } = useAuth();
  const location = useLocation();
  const checkingSession = isLoading ?? loading;

  if (checkingSession) {
    return (
      <div className="state-container loading-container" role="status">
        <div className="spinner" />
        <h2>Verificando sesión...</h2>
        <p>Comprobando tus credenciales de acceso.</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;
