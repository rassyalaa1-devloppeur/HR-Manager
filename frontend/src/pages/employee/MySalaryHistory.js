import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import {
    AccessDeniedCard,
    EmptyState,
    ErrorBanner,
    LoadingState,
    PageHeader
} from '../../components/StatusViews';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

function MySalaryHistory() {
    const [histories, setHistories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [error, setError] = useState('');

    const loadHistories = useCallback(async () => {
        setLoading(true);
        setForbidden(false);
        setError('');

        try {
            const response = await api.get('/salary-history');
            setHistories(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            if (err.response?.status === 403) {
                setForbidden(true);
            } else {
                setError(getErrorMessage(err, 'Erreur lors du chargement de votre historique salarial.'));
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadHistories();
    }, [loadHistories]);

    return (
        <div>
            <PageHeader
                title="Mon Historique Salarial"
                subtitle="Consultez l'évolution de votre rémunération (lecture seule)"
                icon="bi-cash-stack"
            />

            {loading ? (
                <LoadingState message="Vérification de votre historique salarial..." />
            ) : forbidden ? (
                <AccessDeniedCard
                    title="Consultation de l'historique salarial non autorisée par le backend"
                    endpoint="GET /api/salary-history"
                    description="Le contrôleur Symfony SalaryHistoryController restreint actuellement l'accès à /api/salary-history aux utilisateurs disposant du rôle ROLE_ADMIN (réponse HTTP 403). Votre salaire actuel reste visible sur votre Dashboard et Mon Profil via GET /api/employee."
                />
            ) : error ? (
                <ErrorBanner message={error} onRetry={loadHistories} />
            ) : (
                <div className="hr-card hr-table-card">
                    {histories.length === 0 ? (
                        <EmptyState
                            icon="bi-cash-stack"
                            title="Aucun historique disponible"
                            description="Aucune évolution salariale n'a été enregistrée pour votre profil."
                        />
                    ) : (
                        <div className="table-responsive">
                            <table className="table hr-table align-middle">
                                <thead>
                                    <tr>
                                        <th>Ancien salaire</th>
                                        <th>Nouveau salaire</th>
                                        <th>Date de modification</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {histories.map(history => (
                                        <tr key={history.id}>
                                            <td className="text-muted">{formatCurrency(history.ancienSalaire)}</td>
                                            <td className="fw-bold text-success">{formatCurrency(history.nouveauSalaire)}</td>
                                            <td>{formatDate(history.dateModificatio)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default MySalaryHistory;
