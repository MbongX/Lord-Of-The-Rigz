import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthLegacy } from '../../context/AuthContext';
import './ProtectedRoute.css';

const ProtectedRoute = ({ children, requireAuth = true, requireAdmin = false, guestOnly = false }) => {
    const { isAuthenticated, user, loading } = useAuthLegacy();
    const location = useLocation();

    if (loading) {
        return (
            <div className="loading-container-cyber">
                <div className="spinner-cyber" />
                <p className="loading-text-cyber">Authenticating...</p>
            </div>
        );
    }

    // Guest-only routes (login, register) - redirect if already authenticated
    if (guestOnly && isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    // Protected routes - require authentication
    if (requireAuth && !isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Admin-only routes
    if (requireAdmin && (!isAuthenticated || user?.role !== 'Admin')) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
