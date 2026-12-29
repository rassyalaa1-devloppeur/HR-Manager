import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/StatusViews';
import { API_BASE_URL, clearSession, getSessionInfo } from '../utils/auth';

function Settings() {
    const navigate = useNavigate();
    const session = getSessionInfo();

    const handleLogout = () => {
        clearSession();
        navigate('/login');
    };

    const roleLabel = session.isAdmin
        ? 'Administrateur RH (ROLE_ADMIN)'
        : 'Employé (ROLE_EMPLOYEE)';

    return (
        <div>
            <PageHeader
                title="Paramètres"
                subtitle="Informations de session, sécurité JWT et configuration de connexion"
                icon="bi-gear"
            />

            <div className="row g-4">
                <div className="col-lg-7">
                    <div className="hr-card p-4 h-100">
                        <h5 className="fw-bold mb-3" style={{ color: 'var(--hr-navy)' }}>
                            <i className="bi bi-person-gear text-primary me-2"></i>
                            Session active
                        </h5>

                        <div className="row g-3">
                            <div className="col-sm-6">
                                <div className="hr-info-tile">
                                    <div className="small text-muted mb-1">Identifiant / Email</div>
                                    <div className="fw-semibold text-break">
                                        {session.email || 'Non renseigné dans le token'}
                                    </div>
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="hr-info-tile">
                                    <div className="small text-muted mb-1">Rôle principal</div>
                                    <div className="fw-semibold">{roleLabel}</div>
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="hr-info-tile">
                                    <div className="small text-muted mb-1">Émission du jeton JWT</div>
                                    <div className="fw-semibold">
                                        {session.iat ? session.iat.toLocaleString('fr-FR') : '—'}
                                    </div>
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="hr-info-tile">
                                    <div className="small text-muted mb-1">Expiration du jeton JWT</div>
                                    <div className="fw-semibold">
                                        {session.exp ? session.exp.toLocaleString('fr-FR') : '—'}
                                    </div>
                                </div>
                            </div>
                            <div className="col-12">
                                <div className="hr-info-tile">
                                    <div className="small text-muted mb-1">Rôles accordés par Symfony</div>
                                    <div className="d-flex flex-wrap gap-2 mt-1">
                                        {session.roles.length > 0 ? session.roles.map(role => (
                                            <span key={role} className="badge hr-badge-soft-primary px-2 py-1">
                                                {role}
                                            </span>
                                        )) : <span className="text-muted small">—</span>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr className="my-4" />

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                            <div>
                                <h6 className="fw-bold mb-1 text-danger">Fermer la session</h6>
                            </div>
                            <button type="button" className="btn btn-outline-danger" onClick={handleLogout}>
                                <i className="bi bi-box-arrow-right me-2"></i>
                                Déconnexion
                            </button>
                        </div>
                    </div>
                </div>

                <div className="col-lg-5">
                    
                        {/* <h5 className="fw-bold mb-3" style={{ color: 'var(--hr-navy)' }}>
                            <i className="bi bi-hdd-network text-primary me-2"></i>
                            Connexion API Backend
                        </h5>
                        <div className="hr-info-tile mb-3">
                            <div className="small text-muted mb-1">URL API REST Symfony</div>
                            <code className="fw-semibold">{API_BASE_URL}</code>
                        </div> */}
                        {/* <div className="hr-info-tile">
                            <div className="small text-muted mb-1">Authentification</div>
                            <div className="fw-semibold d-flex align-items-center gap-2">
                                <i className="bi bi-shield-check text-success"></i>
                                Bearer JWT (LexikJWT)
                            </div>
                        </div> */}

                    {/* <div className="hr-card p-4 border-warning" style={{ backgroundColor: '#fffbeb' }}>
                        <h6 className="fw-bold mb-2 text-dark">
                            <i className="bi bi-info-circle-fill text-warning me-2"></i>
                            Limitation Backend détectée
                        </h6>
                        <p className="small text-muted mb-0">
                            Le backend Symfony actuel ne fournit pas d&apos;endpoint pour modifier le mot de passe, l&apos;email ou les préférences de compte.
                            Par sécurité et respect des règles du projet, aucun formulaire simulé n&apos;est affiché ici.
                        </p>
                    </div> */}
                </div>
            </div>
        </div>
    );
}

export default Settings;
