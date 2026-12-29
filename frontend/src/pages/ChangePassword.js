
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { clearSession } from '../utils/auth';

function ChangePassword() {
    const navigate = useNavigate();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (newPassword.length < 8) {
            setError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Les nouveaux mots de passe ne correspondent pas.');
            return;
        }

        if (currentPassword === newPassword) {
            setError('Le nouveau mot de passe doit être différent de l’ancien.');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/user/change-password', {
                currentPassword,
                newPassword,
                confirmPassword
            });

            setSuccess(response.data.message || 'Mot de passe modifié avec succès.');

            setTimeout(() => {
                navigate('/employee/dashboard', { replace: true });
            }, 1200);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Une erreur est survenue lors du changement du mot de passe.'
            );
        } finally {
            setLoading(false);
        }
    };

    const passwordField = (
        label,
        value,
        setter,
        visible,
        toggle,
        id,
        autoComplete
    ) => (
        <div className="mb-3">
            <label htmlFor={id} className="form-label fw-semibold small">
                {label}
            </label>

            <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted">
                    <i className="bi bi-lock"></i>
                </span>

                <input
                    id={id}
                    type={visible ? 'text' : 'password'}
                    className="form-control form-control-lg border-start-0 border-end-0"
                    value={value}
                    onChange={e => setter(e.target.value)}
                    autoComplete={autoComplete}
                    required
                />

                <button
                    type="button"
                    className="input-group-text bg-light border-start-0 text-muted"
                    onClick={toggle}
                    aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                    <i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
            </div>
        </div>
    );

    return (
        <div
            className="min-vh-100 d-flex align-items-center justify-content-center p-3"
            style={{
                background: 'linear-gradient(135deg, #eef3fa 0%, #f8fafc 100%)'
            }}
        >
            <div
                className="card border-0 shadow-lg"
                style={{
                    width: '100%',
                    maxWidth: '480px',
                    borderRadius: '18px'
                }}
            >
                <div className="card-body p-4 p-md-5">
                    <div className="text-center mb-4">
                        <div
                            className="d-inline-flex align-items-center justify-content-center rounded-4 mb-3"
                            style={{
                                width: '65px',
                                height: '65px',
                                background: '#e8f0ff',
                                color: '#2563eb',
                                fontSize: '1.8rem'
                            }}
                        >
                            <i className="bi bi-shield-lock"></i>
                        </div>

                        <h3 className="fw-bold mb-2">
                            Changer mon mot de passe
                        </h3>

                        <p className="text-muted small mb-0">
                            Pour sécuriser votre compte, veuillez remplacer
                            votre mot de passe temporaire.
                        </p>
                    </div>

                    {error && (
                        <div className="alert alert-danger py-2 small">
                            <i className="bi bi-exclamation-circle me-2"></i>
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success py-2 small">
                            <i className="bi bi-check-circle me-2"></i>
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {passwordField(
                            'Ancien mot de passe',
                            currentPassword,
                            setCurrentPassword,
                            showCurrent,
                            () => setShowCurrent(value => !value),
                            'currentPassword',
                            'current-password'
                        )}

                        {passwordField(
                            'Nouveau mot de passe',
                            newPassword,
                            setNewPassword,
                            showNew,
                            () => setShowNew(value => !value),
                            'newPassword',
                            'new-password'
                        )}

                        <div className="form-text mb-3">
                            Minimum 8 caractères.
                        </div>

                        {passwordField(
                            'Confirmer le nouveau mot de passe',
                            confirmPassword,
                            setConfirmPassword,
                            showConfirm,
                            () => setShowConfirm(value => !value),
                            'confirmPassword',
                            'new-password'
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg w-100 mt-3"
                            disabled={loading || !!success}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Modification en cours...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-check-circle me-2"></i>
                                    Modifier mon mot de passe
                                </>
                            )}
                        </button>
                    </form>

                    <div className="text-center mt-4">
                        <small className="text-muted">
                            HR Manager © 2026
                        </small>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ChangePassword;
