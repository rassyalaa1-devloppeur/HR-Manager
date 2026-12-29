import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import {
    AccessDeniedCard,
    EmptyState,
    ErrorBanner,
    LoadingState,
    PageHeader
} from '../../components/StatusViews';
import { formatDate, getContractStatus, getErrorMessage } from '../../utils/formatters';

function MyContracts() {
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [forbidden, setForbidden] = useState(false);
    const [error, setError] = useState('');

    const loadContracts = useCallback(async () => {
        setLoading(true);
        setForbidden(false);
        setError('');

        try {
            const response = await api.get('/contract');
            setContracts(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            if (err.response?.status === 403) {
                setForbidden(true);
            } else {
                setError(getErrorMessage(err, 'Erreur lors du chargement de vos contrats.'));
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadContracts();
    }, [loadContracts]);

    return (
        <div>
            <PageHeader
                title="Mes Contrats"
                subtitle="Consultez vos contrats de travail enregistrés (lecture seule)"
                icon="bi-file-earmark-text"
            />

            {loading ? (
                <LoadingState message="Vérification de vos contrats..." />
            ) : forbidden ? (
                <AccessDeniedCard
                    title="Consultation des contrats non autorisée par le backend"
                    endpoint="GET /api/contract"
                    description="Le contrôleur Symfony ContractController restreint actuellement l'accès à /api/contract aux utilisateurs disposant du rôle ROLE_ADMIN (réponse HTTP 403). Conformément aux règles du projet, aucune donnée n'est simulée et le backend n'a pas été modifié."
                />
            ) : error ? (
                <ErrorBanner message={error} onRetry={loadContracts} />
            ) : (
                <div className="hr-card hr-table-card">
                    {contracts.length === 0 ? (
                        <EmptyState
                            icon="bi-file-earmark-text"
                            title="Aucun contrat trouvé"
                            description="Aucun contrat n'est associé à votre profil pour le moment."
                        />
                    ) : (
                        <div className="table-responsive">
                            <table className="table hr-table align-middle">
                                <thead>
                                    <tr>
                                        <th>Type de contrat</th>
                                        <th>Date de début</th>
                                        <th>Date de fin</th>
                                        <th>Statut</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {contracts.map(contract => {
                                        const status = getContractStatus(contract);
                                        return (
                                            <tr key={contract.id}>
                                                <td>
                                                    <span className={`badge ${contract.typeContrat === 'CDI' ? 'hr-badge-soft-primary' : 'hr-badge-soft-sky'} px-3 py-1`}>
                                                        {contract.typeContrat}
                                                    </span>
                                                </td>
                                                <td>{formatDate(contract.dateDebut)}</td>
                                                <td>{contract.dateFin ? formatDate(contract.dateFin) : 'Indéterminée'}</td>
                                                <td>
                                                    <span className={`badge ${status.badgeClass} px-2 py-1`}>
                                                        {status.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default MyContracts;
