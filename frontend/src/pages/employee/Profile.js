import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../../components/StatusViews';
import { getDocumentUrl } from '../../utils/auth';
import {
    formatAnciennete,
    formatCurrency,
    formatDate,
    getErrorMessage,
    getInitials
} from '../../utils/formatters';

function Profile() {
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadProfile = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/employee');
            setEmployee(Array.isArray(response.data) ? response.data[0] || null : null);
        } catch (err) {
            setError(getErrorMessage(err, 'Erreur lors du chargement du profil.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    return (
        <div>
            <PageHeader
                title="Mon Profil"
                subtitle="Consultez vos informations personnelles et professionnelles enregistrées"
                icon="bi-person-badge"
            />

            {loading ? (
                <LoadingState message="Chargement de votre profil..." />
            ) : error ? (
                <ErrorBanner message={error} onRetry={loadProfile} />
            ) : !employee ? (
                <div className="hr-card">
                    <EmptyState
                        icon="bi-person-x"
                        title="Profil indisponible"
                        description="Aucune fiche employé n'est associée à votre compte."
                    />
                </div>
            ) : (
                <div className="hr-card p-4 p-md-5">
                    <div className="d-flex align-items-center gap-3 pb-4 mb-4 border-bottom flex-wrap">
                        <div className="hr-avatar hr-avatar-lg">
                            {getInitials(employee.prenom, employee.nom)}
                        </div>
                        <div className="flex-grow-1">
                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                <h3 className="fw-bold mb-0" style={{ color: 'var(--hr-navy)' }}>
                                    {employee.prenom} {employee.nom}
                                </h3>
                                <span className={`badge ${employee.archive ? 'hr-badge-soft-secondary' : 'hr-badge-soft-success'} px-2 py-1`}>
                                    {employee.archive ? 'Archivé' : 'Actif'}
                                </span>
                            </div>
                            <p className="text-muted mb-0 mt-1">
                                <i className="bi bi-briefcase me-2 text-primary"></i>
                                {employee.typePoste}
                            </p>
                        </div>
                    </div>

                    <div className="row g-3">
                        <div className="col-md-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Nom complet</div>
                                <div className="fw-semibold">{employee.prenom} {employee.nom}</div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Poste occupé</div>
                                <div className="fw-semibold">{employee.typePoste}</div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Département</div>
                                <div className="fw-semibold">
                                    {employee.department?.nomService || 'Non affecté'}
                                    {employee.department?.lieu ? ` — ${employee.department.lieu}` : ''}
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Salaire actuel</div>
                                <div className="fw-bold text-success">
                                    {employee.salaire != null ? formatCurrency(employee.salaire) : 'Non communiqué'}
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Date d&apos;embauche</div>
                                <div className="fw-semibold">{formatDate(employee.dateEmbauche)}</div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Ancienneté</div>
                                <div className="fw-semibold">{formatAnciennete(employee.anciennete)}</div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Dernier diplôme</div>
                                <div className="fw-semibold">{employee.dernierDiplome || 'Non renseigné'}</div>
                            </div>
                        </div>

                        {employee.documentDernierDiplome && (
                            <div className="col-12">
                                <div className="hr-info-tile d-flex align-items-center justify-content-between gap-3 flex-wrap">
                                    <div>
                                        <div className="small text-muted mb-1">Document du dernier diplôme</div>
                                        <div className="fw-semibold">
                                            <i className="bi bi-file-earmark-pdf text-danger me-2"></i>
                                            {employee.documentDernierDiplome.nomFichier}
                                        </div>
                                        <div className="small text-muted">
                                            Ajouté le {formatDate(employee.documentDernierDiplome.dateAjout)}
                                        </div>
                                    </div>
                                    <a
                                        href={getDocumentUrl(employee.documentDernierDiplome.url)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-hr-primary"
                                    >
                                        <i className="bi bi-box-arrow-up-right me-1"></i>
                                        Ouvrir le PDF
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Profile;
