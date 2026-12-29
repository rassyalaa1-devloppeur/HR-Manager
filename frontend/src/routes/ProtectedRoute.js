
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import api from '../services/api';

import {
    clearSession,
    getStoredRoles,
    getStoredToken,
    isTokenExpired
} from '../utils/auth';

function ProtectedRoute({
    children,
    allowedRoles,
    allowPasswordChange = false
}) {
    const location = useLocation();

    const [status, setStatus] = useState('loading');
    const [user, setUser] = useState(null);

    useEffect(() => {
        let active = true;

        const verifyUser = async () => {
            const token = getStoredToken();
            const roles = getStoredRoles();

            if (!token || isTokenExpired(token)) {
                clearSession();

                if (active) {
                    setStatus('unauthorized');
                }

                return;
            }

            const authorized = allowedRoles.some(role =>
                roles.includes(role)
            );

            if (!authorized) {
                if (active) {
                    setStatus('forbidden');
                }

                return;
            }

            try {
                const response = await api.get('/user/me');

                if (!active) return;

                const currentUser = response.data;

                setUser(currentUser);

                if (
                    currentUser.mustChangePassword &&
                    !allowPasswordChange
                ) {
                    setStatus('must-change-password');
                    return;
                }

                if (
                    !currentUser.mustChangePassword &&
                    allowPasswordChange
                ) {
                    setStatus('password-already-changed');
                    return;
                }

                setStatus('authorized');

            } catch (error) {
                if (!active) return;

                if (error.response?.status === 401) {
                    clearSession();
                    setStatus('unauthorized');
                } else {
                    setStatus('error');
                }
            }
        };

        verifyUser();

        return () => {
            active = false;
        };
    }, [allowedRoles, allowPasswordChange]);

    if (status === 'loading') {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <div className="text-center">
                    <div className="spinner-border text-primary mb-3"></div>
                    <p className="text-muted">Vérification de votre session...</p>
                </div>
            </div>
        );
    }

    if (status === 'unauthorized') {
        return <Navigate to="/login" replace />;
    }

    if (status === 'forbidden') {
        const roles = getStoredRoles();

        if (roles.includes('ROLE_ADMIN')) {
            return <Navigate to="/admin/dashboard" replace />;
        }

        if (roles.includes('ROLE_EMPLOYEE')) {
            return <Navigate to="/employee/dashboard" replace />;
        }

        clearSession();

        return <Navigate to="/login" replace />;
    }

    if (status === 'must-change-password') {
        return <Navigate to="/change-password" replace />;
    }

    if (status === 'password-already-changed') {
        return <Navigate to="/employee/dashboard" replace />;
    }

    if (status === 'error') {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <div className="alert alert-warning">
                    Impossible de vérifier votre compte. Vérifiez votre connexion puis réessayez.
                    <button
                        className="btn btn-sm btn-outline-primary d-block mt-3"
                        onClick={() => window.location.reload()}
                    >
                        Réessayer
                    </button>
                </div>
            </div>
        );
    }

    return children;
}

export default ProtectedRoute;
