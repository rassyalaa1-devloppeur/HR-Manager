import React, { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import AdminModal from '../../components/AdminModal';
import ConfirmModal from '../../components/ConfirmModal';
import { useToast } from '../../components/ToastContext';
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../../components/StatusViews';
import { getDocumentUrl } from '../../utils/auth';
import { formatDate, getErrorMessage } from '../../utils/formatters';

const SUGGESTED_TYPES = [
    'Contrat',
    'Diplome',
    'Attestation',
    'Fiche de paie',
    'CV',
    'CIN',
    'Autre'
];

function DocumentList() {
    const { showToast } = useToast();
    const [documents, setDocuments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [employeeError, setEmployeeError] = useState('');

    // Upload / Edit modal
    const [showForm, setShowForm] = useState(false);
    const [editingDocument, setEditingDocument] = useState(null);
    const [form, setForm] = useState({
        typeDocument: '',
        employeeId: '',
        fichier: null
    });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    // Delete confirmation
    const [documentToDelete, setDocumentToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const loadDocuments = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/document');
            setDocuments(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(getErrorMessage(err, 'Erreur lors du chargement des documents.'));
        } finally {
            setLoading(false);
        }
    }, []);

    const loadEmployees = useCallback(async () => {
        setEmployeeError('');

        try {
            const response = await api.get('/employee', {
                params: { includeArchived: 1 }
            });
            setEmployees(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setEmployees([]);
            setEmployeeError(getErrorMessage(err, 'Impossible de charger la liste des employés.'));
        }
    }, []);

    useEffect(() => {
        loadDocuments();
        loadEmployees();
    }, [loadDocuments, loadEmployees]);

    const availableTypes = useMemo(() => {
        const set = new Set();
        documents.forEach(doc => {
            if (doc.typeDocument) set.add(doc.typeDocument);
        });
        return Array.from(set).sort();
    }, [documents]);

    const filteredDocuments = useMemo(() => {
        const q = search.trim().toLowerCase();
        return documents.filter(doc => {
            if (typeFilter && doc.typeDocument !== typeFilter) return false;
            if (q) {
                const fileName = (doc.nomFichier || '').toLowerCase();
                const empName = doc.employee
                    ? `${doc.employee.prenom} ${doc.employee.nom}`.toLowerCase()
                    : '';
                const docType = (doc.typeDocument || '').toLowerCase();
                if (!fileName.includes(q) && !empName.includes(q) && !docType.includes(q)) {
                    return false;
                }
            }
            return true;
        });
    }, [documents, search, typeFilter]);

    const openCreateForm = () => {
        setEditingDocument(null);
        setForm({ typeDocument: '', employeeId: '', fichier: null });
        setFormError('');
        setShowForm(true);
    };

    const openEditForm = (doc) => {
        setEditingDocument(doc);
        setForm({
            typeDocument: doc.typeDocument || '',
            employeeId: doc.employee?.id ? String(doc.employee.id) : '',
            fichier: null
        });
        setFormError('');
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;
        setShowForm(false);
        setEditingDocument(null);
        setFormError('');
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0] || null;
        if (file && file.type !== 'application/pdf') {
            setFormError('Seuls les fichiers au format PDF sont autorisés.');
            event.target.value = '';
            setForm(current => ({ ...current, fichier: null }));
            return;
        }
        setFormError('');
        setForm(current => ({ ...current, fichier: file }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError('');

        if (!form.typeDocument.trim()) {
            setFormError('Le type de document est obligatoire.');
            return;
        }

        if (!form.employeeId) {
            setFormError('Veuillez sélectionner un employé.');
            return;
        }

        if (!editingDocument && !form.fichier) {
            setFormError('Veuillez sélectionner un fichier PDF.');
            return;
        }

        setSaving(true);

        try {
            if (editingDocument) {
                // Send JSON on PUT so Symfony reliably parses typeDocument and employeeId
                await api.put(`/document/${editingDocument.id}`, {
                    typeDocument: form.typeDocument.trim(),
                    employeeId: Number(form.employeeId)
                });
                showToast('Document modifié avec succès.', 'success');
            } else {
                // Exact FormData field names required by Symfony DocumentController::store
                const formData = new FormData();
                formData.append('fichier', form.fichier);
                formData.append('typeDocument', form.typeDocument.trim());
                formData.append('employeeId', String(form.employeeId));

                await api.post('/document', formData);
                showToast('Document PDF ajouté avec succès.', 'success');
            }

            setShowForm(false);
            setEditingDocument(null);
            await loadDocuments();
        } catch (err) {
            setFormError(getErrorMessage(err, "Erreur lors de l'enregistrement du document."));
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!documentToDelete) return;
        setDeletingId(documentToDelete.id);
        try {
            await api.delete(`/document/${documentToDelete.id}`);
            showToast('Document supprimé avec succès.', 'success');
            setDocumentToDelete(null);
            await loadDocuments();
        } catch (err) {
            showToast(getErrorMessage(err, 'Erreur lors de la suppression du document.'), 'danger');
            setDocumentToDelete(null);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <PageHeader
                title="Gestion des documents"
                subtitle="Importez, consultez, téléchargez et gérez les fichiers PDF des collaborateurs"
                icon="bi-folder2-open"
                action={
                    <button className="btn btn-hr-primary" onClick={openCreateForm}>
                        <i className="bi bi-cloud-arrow-up me-2"></i>
                        Ajouter un PDF
                    </button>
                }
            />

            <ErrorBanner message={error} onRetry={loadDocuments} />
            {employeeError && (
                <div className="alert alert-warning border-0 shadow-sm small" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {employeeError}
                </div>
            )}

            <div className="hr-card p-3 mb-4">
                <div className="row g-3 align-items-center">
                    <div className="col-md-6">
                        <div className="input-group">
                            <span className="input-group-text bg-light border-end-0 text-muted">
                                <i className="bi bi-search"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control border-start-0"
                                placeholder="Rechercher par fichier, employé ou type..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={typeFilter}
                            onChange={e => setTypeFilter(e.target.value)}
                            aria-label="Filtrer par type de document"
                        >
                            <option value="">Tous les types</option>
                            {availableTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-3 text-md-end small text-muted">
                        <strong style={{ color: 'var(--hr-navy)' }}>{filteredDocuments.length}</strong> document{filteredDocuments.length > 1 ? 's' : ''}
                    </div>
                </div>
            </div>

            {loading ? (
                <LoadingState message="Chargement des documents..." />
            ) : error ? null : (
                <div className="hr-card hr-table-card">
                    {filteredDocuments.length === 0 ? (
                        <EmptyState
                            icon="bi-file-earmark-pdf"
                            title="Aucun document trouvé"
                            description="Téléversez un premier document PDF associé à un employé."
                            action={
                                !search && !typeFilter && (
                                    <button className="btn btn-hr-primary btn-sm" onClick={openCreateForm}>
                                        <i className="bi bi-cloud-arrow-up me-1"></i>
                                        Ajouter un PDF
                                    </button>
                                )
                            }
                        />
                    ) : (
                        <div className="table-responsive">
                            <table className="table hr-table align-middle">
                                <thead>
                                    <tr>
                                        <th>Fichier</th>
                                        <th>Employé</th>
                                        <th>Type</th>
                                        <th>Date d&apos;ajout</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDocuments.map(doc => {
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
                                                        <div className="min-w-0">
                                                            <div className="fw-semibold text-truncate" style={{ maxWidth: '280px' }} title={doc.nomFichier}>
                                                                {doc.nomFichier}
                                                            </div>
                                                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                                                                Document #{doc.id}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    {doc.employee
                                                        ? `${doc.employee.prenom} ${doc.employee.nom}`
                                                        : 'Employé indisponible'}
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
                                                        className="btn btn-sm btn-outline-info hr-action-btn me-1"
                                                        title="Consulter le PDF"
                                                        aria-label={`Consulter ${doc.nomFichier}`}
                                                    >
                                                        <i className="bi bi-eye"></i>
                                                    </a>
                                                    <a
                                                        href={fileUrl}
                                                        download={doc.nomFichier}
                                                        className="btn btn-sm btn-outline-success hr-action-btn me-1"
                                                        title="Télécharger"
                                                        aria-label={`Télécharger ${doc.nomFichier}`}
                                                    >
                                                        <i className="bi bi-download"></i>
                                                    </a>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary hr-action-btn me-1"
                                                        onClick={() => openEditForm(doc)}
                                                        title="Modifier les informations"
                                                        aria-label={`Modifier ${doc.nomFichier}`}
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger hr-action-btn"
                                                        onClick={() => setDocumentToDelete(doc)}
                                                        disabled={deletingId === doc.id}
                                                        title="Supprimer"
                                                        aria-label={`Supprimer ${doc.nomFichier}`}
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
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

            {showForm && (
                <AdminModal
                    title={editingDocument ? 'Modifier le document' : 'Ajouter un document PDF'}
                    onClose={closeForm}
                    onSubmit={handleSubmit}
                    saving={saving}
                    error={formError}
                    submitLabel={editingDocument ? 'Enregistrer' : 'Importer le PDF'}
                >
                    <div className="mb-3">
                        <label className="form-label fw-semibold small" htmlFor="documentEmployee">
                            Employé associé
                        </label>
                        <select
                            id="documentEmployee"
                            className="form-select"
                            value={form.employeeId}
                            onChange={e => setForm(current => ({ ...current, employeeId: e.target.value }))}
                            required
                        >
                            <option value="">Sélectionner un employé</option>
                            {employees.map(employee => (
                                <option key={employee.id} value={employee.id}>
                                    {employee.prenom} {employee.nom}{employee.archive ? ' (archivé)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label fw-semibold small" htmlFor="documentType">
                            Type de document
                        </label>
                        <input
                            id="documentType"
                            list="documentTypeSuggestions"
                            className="form-control"
                            placeholder="Ex : Diplome, Contrat, Attestation..."
                            value={form.typeDocument}
                            onChange={e => setForm(current => ({ ...current, typeDocument: e.target.value }))}
                            maxLength="100"
                            required
                        />
                        <datalist id="documentTypeSuggestions">
                            {SUGGESTED_TYPES.map(type => (
                                <option key={type} value={type} />
                            ))}
                        </datalist>
                        <div className="form-text">
                            Astuce : utilisez exactement <code>Diplome</code> pour qu&apos;il apparaisse comme dernier document diplôme sur la fiche employé.
                        </div>
                    </div>

                    {!editingDocument ? (
                        <div>
                            <label className="form-label fw-semibold small" htmlFor="documentFile">
                                Fichier PDF
                            </label>
                            <input
                                id="documentFile"
                                type="file"
                                accept="application/pdf,.pdf"
                                className="form-control"
                                onChange={handleFileChange}
                                required
                            />
                            <div className="form-text">Format accepté uniquement : PDF.</div>
                        </div>
                    ) : (
                        <div className="alert alert-info border-0 small mb-0">
                            <i className="bi bi-info-circle me-2"></i>
                            Fichier actuel : <strong>{editingDocument.nomFichier}</strong>. Pour remplacer le fichier PDF lui-même, supprimez puis réimportez le document (limitation PHP sur les requêtes <code>PUT multipart/form-data</code>).
                        </div>
                    )}
                </AdminModal>
            )}

            {documentToDelete && (
                <ConfirmModal
                    title="Supprimer le document"
                    message={`Voulez-vous vraiment supprimer le document « ${documentToDelete.nomFichier} » ?`}
                    confirmLabel="Supprimer"
                    loading={deletingId === documentToDelete.id}
                    onCancel={() => setDocumentToDelete(null)}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    );
}

export default DocumentList;
