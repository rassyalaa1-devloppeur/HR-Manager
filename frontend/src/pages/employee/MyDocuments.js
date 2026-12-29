import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import {
    AccessDeniedCard,
    EmptyState,
    ErrorBanner,
    LoadingState,
    PageHeader
} from '../../components/StatusViews';
import { getDocumentUrl } from '../../utils/auth';
import { formatDate, getErrorMessage } from '../../utils/formatters';

function MyDocuments() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [forbidden, setForbidden] = useState(false);

    const loadDocuments = useCallback(async () => {
        setLoading(true);
        setError('');
        setForbidden(false);

        try {
            const response = await api.get('/document');
            setDocuments(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            if (err.response?.status === 403) {
                setForbidden(true);
            } else {
                setError(getErrorMessage(err, 'Erreur lors du chargement de vos documents.'));
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    return (
        <div>
            <PageHeader
                title="Mes Documents"
                subtitle="Consultez et téléchargez vos documents PDF personnels (lecture seule)"
                icon="bi-file-earmark-pdf"
            />

            {loading ? (
                <LoadingState message="Chargement de vos documents..." />
            ) : forbidden ? (
                <AccessDeniedCard
                    endpoint="GET /api/document"
                    description="Votre compte n'a pas l'autorisation de consulter les documents."
                />
            ) : error ? (
                <ErrorBanner message={error} onRetry={loadDocuments} />
            ) : (
                <div className="hr-card hr-table-card">
                    {documents.length === 0 ? (
                        <EmptyState
                            icon="bi-file-earmark-pdf"
                            title="Aucun document disponible"
                            description="Aucun fichier PDF n'a encore été ajouté à votre dossier personnel par le service RH."
                        />
                    ) : (
                        <div className="table-responsive">
                            <table className="table hr-table align-middle">
                                <thead>
                                    <tr>
                                        <th>Nom du fichier</th>
                                        <th>Type de document</th>
                                        <th>Date d&apos;ajout</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {documents.map(doc => {
                                        const fileUrl = getDocumentUrl(doc.url);
                                        return (
                                            <tr key={doc.id}>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div
                                                            className="hr-kpi-icon hr-badge-soft-danger"
                                                            style={{ width: '36px', height: '36px', fontSize: '1.1rem' }}
                                                        >
                                                            <i className="bi bi-file-earmark-pdf"></i>
                                                        </div>
                                                        <span className="fw-semibold">{doc.nomFichier}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="badge hr-badge-soft-sky px-2 py-1">
                                                        {doc.typeDocument}
                                                    </span>
                                                </td>
                                                <td>{formatDate(doc.dateAjout)}</td>
                                                <td className="text-end text-nowrap">
                                                    <a
                                                        href={fileUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="btn btn-sm btn-outline-primary me-2"
                                                    >
                                                        <i className="bi bi-eye me-1"></i>
                                                        Consulter
                                                    </a>
                                                    <a
                                                        href={fileUrl}
                                                        download={doc.nomFichier}
                                                        className="btn btn-sm btn-outline-success"
                                                    >
                                                        <i className="bi bi-download me-1"></i>
                                                        Télécharger
                                                    </a>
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

export default MyDocuments;
