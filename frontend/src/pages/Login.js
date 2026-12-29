
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
    clearSession,
    decodeJwt,
    getStoredRoles,
    getStoredToken,
    isTokenExpired,
    saveSession
} from '../utils/auth';

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const redirectUser = (user, roles) => {
        if (roles.includes('ROLE_ADMIN')) {
            navigate('/admin/dashboard', { replace: true });
        } else if (roles.includes('ROLE_EMPLOYEE')) {
            if (user.mustChangePassword) {
                navigate('/change-password', { replace: true });
            } else {
                navigate('/employee/dashboard', { replace: true });
            }
        } else {
            clearSession();
            setError('Rôle utilisateur non reconnu.');
        }
    };

    useEffect(() => {
        let active = true;

        const checkSession = async () => {
            const token = getStoredToken();

            if (!token) return;

            if (isTokenExpired(token)) {
                clearSession();
                return;
            }

            try {
                const response = await api.get('/user/me');

                if (!active) return;

                const user = response.data;
                const roles = user.roles || getStoredRoles();

                redirectUser(user, roles);
            } catch (error) {
                if (active) {
                    clearSession();
                }
            }
        };

        checkSession();

        return () => {
            active = false;
        };
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await api.post('/login_check', {
                email: email.trim(),
                password
            });

            const token = response.data.token;

            if (!token) {
                throw new Error('Token JWT introuvable.');
            }

            const decoded = decodeJwt(token);
            const roles = decoded?.roles || [];

            saveSession(
                token,
                roles,
                decoded?.username || email.trim()
            );

            const userResponse = await api.get('/user/me');
            const user = userResponse.data;

            redirectUser(user, user.roles || roles);

        } catch (err) {
            clearSession();

            if (err.response?.status === 401) {
                setError('Email ou mot de passe incorrect.');
            } else if (err.response) {
                setError(
                    err.response.data?.message ||
                    'Erreur lors de la connexion.'
                );
            } else {
                setError(
                    err.message === 'Token JWT introuvable.'
                        ? err.message
                        : 'Impossible de contacter le serveur backend.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="hr-login-page">
            <div className="hr-login-brand-panel">
                <div className="position-relative" style={{ zIndex: 1 }}>
                    <div className="d-flex align-items-center gap-3 mb-5">
                        <div
                            className="hr-brand-icon"
                            style={{
                                width: '50px',
                                height: '50px',
                                fontSize: '1.55rem'
                            }}
                        >
                            <i className="bi bi-people-fill"></i>
                        </div>

                        <div>
                            <h2 className="fw-bold mb-0 fs-3">HR Manager</h2>
                            <small
                                className="text-info opacity-75 text-uppercase"
                                style={{ letterSpacing: '0.08em' }}
                            >
                                Plateforme SIRH
                            </small>
                        </div>
                    </div>

                    <h1
                        className="display-6 fw-bold mb-3"
                        style={{
                            maxWidth: '460px',
                            lineHeight: 1.2
                        }}
                    >
                        Pilotez vos ressources humaines avec clarté et efficacité.
                    </h1>

                    <p
                        className="text-light opacity-75 fs-6 mb-5"
                        style={{ maxWidth: '440px' }}
                    >
                        Centralisez la gestion des employés, départements,
                        contrats, historiques salariaux et documents PDF
                        depuis un portail sécurisé.
                    </p>

                    <div
                        className="d-flex flex-column gap-3"
                        style={{ maxWidth: '420px' }}
                    >
                        {[
                            {
                                icon: 'bi-bar-chart-line',
                                text: 'Tableau de bord RH et indicateurs en temps réel'
                            },
                            {
                                icon: 'bi-shield-lock',
                                text: 'Authentification sécurisée JWT par rôle'
                            },
                            {
                                icon: 'bi-file-earmark-pdf',
                                text: 'Espace documentaire PDF centralisé'
                            }
                        ].map(item => (
                            <div
                                key={item.text}
                                className="d-flex align-items-center gap-3"
                            >
                                <div
                                    className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        backgroundColor: 'rgba(255,255,255,0.12)'
                                    }}
                                >
                                    <i className={`bi ${item.icon} text-info fs-5`}></i>
                                </div>

                                <span className="small text-light opacity-90">
                                    {item.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    className="position-relative small text-light opacity-50"
                    style={{ zIndex: 1 }}
                >
                    HR Manager © 2026
                </div>
            </div>

            <div className="hr-login-form-panel">
                <div className="hr-login-card">
                    <div className="text-center mb-4">
                        <div className="d-lg-none d-inline-flex align-items-center justify-content-center hr-brand-icon mb-3">
                            <i className="bi bi-people-fill"></i>
                        </div>

                        <h3
                            className="fw-bold mb-1"
                            style={{ color: 'var(--hr-navy)' }}
                        >
                            Connexion
                        </h3>

                        <p className="text-muted small mb-0">
                            Accédez à votre espace Administrateur ou Employé
                        </p>
                    </div>

                    {error && (
                        <div
                            className="alert alert-danger border-0 py-2 px-3 small d-flex align-items-center gap-2"
                            role="alert"
                        >
                            <i className="bi bi-exclamation-circle-fill"></i>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label
                                className="form-label fw-semibold small"
                                htmlFor="loginEmail"
                            >
                                Adresse email
                            </label>

                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0 text-muted">
                                    <i className="bi bi-envelope"></i>
                                </span>

                                <input
                                    id="loginEmail"
                                    type="email"
                                    className="form-control form-control-lg border-start-0"
                                    placeholder="exemple@entreprise.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label
                                className="form-label fw-semibold small"
                                htmlFor="loginPassword"
                            >
                                Mot de passe
                            </label>

                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0 text-muted">
                                    <i className="bi bi-lock"></i>
                                </span>

                                <input
                                    id="loginPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    className="form-control form-control-lg border-start-0 border-end-0"
                                    placeholder="Votre mot de passe"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="input-group-text bg-light border-start-0 text-muted"
                                    onClick={() => setShowPassword(current => !current)}
                                    aria-label={
                                        showPassword
                                            ? 'Masquer le mot de passe'
                                            : 'Afficher le mot de passe'
                                    }
                                >
                                    <i
                                        className={`bi ${
                                            showPassword
                                                ? 'bi-eye-slash'
                                                : 'bi-eye'
                                        }`}
                                    ></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-hr-primary btn-lg w-100 py-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        aria-hidden="true"
                                    ></span>
                                    Connexion en cours...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-box-arrow-in-right me-2"></i>
                                    Se connecter
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-muted small mt-4 mb-0">
                        HR Manager © 2026
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
