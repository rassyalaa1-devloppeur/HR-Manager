import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/StatusViews';
import { getDocumentUrl } from '../../utils/auth';
import {
    formatAnciennete,
    formatCurrency,
    formatDate,
    getErrorMessage,
    getInitials
} from '../../utils/formatters';

function EmployeeDashboard() {
    const [employee, setEmployee] = useState(null);
    const [documentsCount, setDocumentsCount] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/employee');
            setEmployee(Array.isArray(response.data) ? response.data[0] || null : null);
        } catch (err) {
            setError(getErrorMessage(err, 'Erreur lors du chargement de votre espace.'));
            setLoading(false);
            return;
        }

        try {
            const docRes = await api.get('/document');
            setDocumentsCount(Array.isArray(docRes.data) ? docRes.data.length : 0);
        } catch {
            setDocumentsCount(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    if (loading) {
        return <LoadingState message="Chargement de votre tableau de bord..." />;
    }

    if (error) {
        return <ErrorBanner message={error} onRetry={loadData} />;
    }

    if (!employee) {
        return (
            <div className="hr-card">
                <EmptyState
                    icon="bi-person-x"
                    title="Aucun profil employé associé"
                    description="Votre compte utilisateur n'est relié à aucune fiche employé. Contactez le service RH."
                />
            </div>
        );
    }

    const infoCards = [
        {
            label: 'Poste',
            value: employee.typePoste || 'Non défini',
            icon: 'bi-briefcase',
            bg: '#dbeafe',
            color: '#1d4ed8'
        },
        {
            label: 'Département',
            value: employee.department?.nomService || 'Non affecté',
            hint: employee.department?.lieu || null,
            icon: 'bi-building',
            bg: '#e0f2fe',
            color: '#0369a1'
        },
        {
            label: "Date d'embauche",
            value: formatDate(employee.dateEmbauche),
            icon: 'bi-calendar-check',
            bg: '#d1fae5',
            color: '#047857'
        },
        {
            label: 'Ancienneté',
            value: formatAnciennete(employee.anciennete),
            icon: 'bi-hourglass-split',
            bg: '#ede9fe',
            color: '#6d28d9'
        },
        {
            label: 'Salaire actuel',
            value: employee.salaire != null ? formatCurrency(employee.salaire) : 'Non communiqué',
            icon: 'bi-cash-stack',
            bg: '#d1fae5',
            color: '#047857'
        },
        {
            label: 'Dernier diplôme',
            value: employee.dernierDiplome || 'Non renseigné',
            icon: 'bi-mortarboard',
            bg: '#fef3c7',
            color: '#b45309'
        }
    ];

    return (
        <div>
            {/* Welcome Hero */}
            <div className="hr-hero-banner mb-4">
                <div className="position-relative d-flex align-items-center justify-content-between flex-wrap gap-3" style={{ zIndex: 1 }}>
                    <div className="d-flex align-items-center gap-3">
                        <div
                            className="rounded-4 d-flex align-items-center justify-content-center fw-bold fs-3 flex-shrink-0"
                            style={{
                                width: '68px',
                                height: '68px',
                                backgroundColor: 'rgba(255,255,255,0.18)',
                                border: '2px solid rgba(255,255,255,0.35)'
                            }}
                        >
                            {getInitials(employee.prenom, employee.nom)}
                        </div>
                        <div>
                            <div className="small text-white-50 text-uppercase fw-semibold" style={{ letterSpacing: '0.06em' }}>
                                Espace Personnel Collaborateur
                            </div>
                            <h2 className="fw-bold mb-1">
                                Bienvenue, {employee.prenom} {employee.nom}
                            </h2>
                            <p className="mb-0 text-white-50 small">
                                {employee.typePoste}
                                {employee.department?.nomService ? ` • ${employee.department.nomService}` : ''}
                            </p>
                        </div>
                    </div>

                    <div className="d-flex gap-2 flex-wrap">
                        <Link to="/employee/profile" className="btn btn-light btn-sm fw-semibold px-3 py-2">
                            <i className="bi bi-person-badge me-2"></i>
                            Mon Profil
                        </Link>
                        <Link to="/employee/documents" className="btn btn-outline-light btn-sm fw-semibold px-3 py-2">
                            <i className="bi bi-file-earmark-pdf me-2"></i>
                            Mes Documents{documentsCount !== null ? ` (${documentsCount})` : ''}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Info KPI Cards */}
            <div className="row g-3 mb-4">
                {infoCards.map(card => (
                    <div key={card.label} className="col-sm-6 col-xl-4">
                        <div className="hr-card hr-kpi-card h-100">
                            <div className="d-flex justify-content-between align-items-start gap-3">
                                <div className="min-w-0">
                                    <div className="hr-kpi-label mb-2">{card.label}</div>
                                    <div className="fw-bold fs-5" style={{ color: 'var(--hr-navy)' }}>
                                        {card.value}
                                    </div>
                                    {card.hint && (
                                        <div className="small text-muted mt-1">
                                            <i className="bi bi-geo-alt me-1"></i>
                                            {card.hint}
                                        </div>
                                    )}
                                </div>
                                <div
                                    className="hr-kpi-icon"
                                    style={{ backgroundColor: card.bg, color: card.color }}
                                >
                                    <i className={`bi ${card.icon}`}></i>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Diploma Document & Quick Links */}
            <div className="row g-4">
                <div className="col-lg-6">
                    <div className="hr-card p-4 h-100">
                        <h5 className="fw-bold mb-3" style={{ color: 'var(--hr-navy)' }}>
                            <i className="bi bi-mortarboard text-primary me-2"></i>
                            Justificatif du dernier diplôme
                        </h5>
                        {employee.documentDernierDiplome ? (
                            <div className="hr-info-tile d-flex align-items-center justify-content-between gap-3 flex-wrap">
                                <div>
                                    <div className="fw-semibold">
                                        <i className="bi bi-file-earmark-pdf text-danger me-2"></i>
                                        {employee.documentDernierDiplome.nomFichier}
                                    </div>
                                    <div className="small text-muted mt-1">
                                        Ajouté le {formatDate(employee.documentDernierDiplome.dateAjout)}
                                    </div>
                                </div>
                                <a
                                    href={getDocumentUrl(employee.documentDernierDiplome.url)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-sm btn-hr-primary"
                                >
                                    <i className="bi bi-eye me-1"></i>
                                    Consulter
                                </a>
                            </div>
                        ) : (
                            <div className="text-muted small py-3">
                                <i className="bi bi-info-circle me-2"></i>
                                Aucun document PDF de type <code>Diplome</code> n&apos;est encore rattaché à votre dossier.
                            </div>
                        )}
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="hr-card p-4 h-100">
                        <h5 className="fw-bold mb-3" style={{ color: 'var(--hr-navy)' }}>
                            <i className="bi bi-compass text-primary me-2"></i>
                            Accès rapide
                        </h5>
                        <div className="row g-2">
                            {[
                                { to: '/employee/profile', icon: 'bi-person-badge', label: 'Mon Profil', desc: 'Fiche personnelle' },
                                { to: '/employee/documents', icon: 'bi-file-earmark-pdf', label: 'Mes Documents', desc: 'Fichiers PDF' },
                                { to: '/employee/contracts', icon: 'bi-file-earmark-text', label: 'Mes Contrats', desc: 'Lecture seule' },
                                { to: '/employee/salaries', icon: 'bi-cash-stack', label: 'Historique Salarial', desc: 'Lecture seule' }
                            ].map(item => (
                                <div key={item.to} className="col-sm-6">
                                    <Link
                                        to={item.to}
                                        className="hr-info-tile d-flex align-items-center gap-3 text-decoration-none hr-card-hover"
                                    >
                                        <div
                                            className="hr-kpi-icon hr-badge-soft-sky"
                                            style={{ width: '40px', height: '40px', fontSize: '1.1rem' }}
                                        >
                                            <i className={`bi ${item.icon}`}></i>
                                        </div>
                                        <div>
                                            <div className="fw-bold small" style={{ color: 'var(--hr-navy)' }}>{item.label}</div>
                                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>{item.desc}</div>
                                        </div>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default EmployeeDashboard;
