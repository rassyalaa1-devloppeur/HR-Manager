import React, { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import AdminModal from '../../components/AdminModal';
import ConfirmModal from '../../components/ConfirmModal';
import { useToast } from '../../components/ToastContext';
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../../components/StatusViews';
import { formatDate, getContractStatus, getErrorMessage } from '../../utils/formatters';

function ContractList() {
    const { showToast } = useToast();
    const [contracts, setContracts] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [employeeError, setEmployeeError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingContract, setEditingContract] = useState(null);
    const [form, setForm] = useState({
        typeContrat: 'CDI',
        dateDebut: '',
        dateFin: '',
        employeeId: ''
    });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [contractToDelete, setContractToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const loadContracts = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/contract');
            setContracts(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(getErrorMessage(err, 'Erreur lors du chargement des contrats.'));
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
        loadContracts();
        loadEmployees();
    }, [loadContracts, loadEmployees]);

    const stats = useMemo(() => {
        const cdi = contracts.filter(c => c.typeContrat === 'CDI').length;
        const cdd = contracts.filter(c => c.typeContrat === 'CDD').length;
        const expiring = contracts.filter(c => getContractStatus(c).key === 'expiring').length;
        return { total: contracts.length, cdi, cdd, expiring };
    }, [contracts]);

    const filteredContracts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return contracts.filter(contract => {
            if (typeFilter && contract.typeContrat !== typeFilter) return false;
            if (q) {
                const name = contract.employee
                    ? `${contract.employee.prenom} ${contract.employee.nom}`.toLowerCase()
                    : '';
                if (!name.includes(q)) return false;
            }
            return true;
        });
    }, [contracts, search, typeFilter]);

    const openCreateForm = () => {
        setEditingContract(null);
        setForm({
            typeContrat: 'CDI',
            dateDebut: '',
            dateFin: '',
            employeeId: ''
        });
        setFormError('');
        setShowForm(true);
    };

    const openEditForm = (contract) => {
        setEditingContract(contract);
        setForm({
            typeContrat: contract.typeContrat,
            dateDebut: contract.dateDebut || '',
            dateFin: contract.dateFin || '',
            employeeId: contract.employee?.id ? String(contract.employee.id) : ''
        });
        setFormError('');
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;
        setShowForm(false);
        setFormError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (form.dateFin && form.dateFin < form.dateDebut) {
            setFormError('La date de fin doit être postérieure à la date de début.');
            return;
        }

        setSaving(true);
        setFormError('');

        const contractData = {
            typeContrat: form.typeContrat,
            dateDebut: form.dateDebut,
            dateFin: form.dateFin || null,
            employeeId: Number(form.employeeId)
        };

        try {
            if (editingContract) {
                await api.put(`/contract/${editingContract.id}`, contractData);
                showToast('Contrat modifié avec succès.', 'success');
            } else {
                await api.post('/contract', contractData);
                showToast('Contrat ajouté avec succès.', 'success');
            }

            setShowForm(false);
            setEditingContract(null);
            await loadContracts();
        } catch (err) {
            setFormError(getErrorMessage(err, "Erreur lors de l'enregistrement du contrat."));
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!contractToDelete) return;
        setDeletingId(contractToDelete.id);
        try {
            await api.delete(`/contract/${contractToDelete.id}`);
            showToast('Contrat supprimé avec succès.', 'success');
            setContractToDelete(null);
            await loadContracts();
        } catch (err) {
            showToast(getErrorMessage(err, 'Erreur lors de la suppression du contrat.'), 'danger');
            setContractToDelete(null);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <PageHeader
                title="Gestion des contrats"
                subtitle="Suivez les contrats CDI / CDD et anticipez les fins de contrat"
                icon="bi-file-earmark-text"
                action={
                    <button className="btn btn-hr-primary" onClick={openCreateForm}>
                        <i className="bi bi-plus-lg me-2"></i>
                        Ajouter un contrat
                    </button>
                }
            />

            {/* Summary KPIs */}
            <div className="row g-3 mb-4">
                <div className="col-6 col-xl-3">
                    <div className="hr-card p-3">
                        <div className="small text-muted fw-semibold">Total contrats</div>
                        <div className="fs-4 fw-bold mt-1" style={{ color: 'var(--hr-navy)' }}>{stats.total}</div>
                    </div>
                </div>
                <div className="col-6 col-xl-3">
                    <div className="hr-card p-3">
                        <div className="small text-muted fw-semibold">Contrats CDI</div>
                        <div className="fs-4 fw-bold mt-1 text-primary">{stats.cdi}</div>
                    </div>
                </div>
                <div className="col-6 col-xl-3">
                    <div className="hr-card p-3">
                        <div className="small text-muted fw-semibold">Contrats CDD</div>
                        <div className="fs-4 fw-bold mt-1 text-info">{stats.cdd}</div>
                    </div>
                </div>
                <div className="col-6 col-xl-3">
                    <div className="hr-card p-3">
                        <div className="small text-muted fw-semibold">Expirent ≤ 30 jours</div>
                        <div className="fs-4 fw-bold mt-1 text-warning">{stats.expiring}</div>
                    </div>
                </div>
            </div>

            <ErrorBanner message={error} onRetry={loadContracts} />
            {employeeError && (
                <div className="alert alert-warning border-0 shadow-sm small" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {employeeError}
                </div>
            )}

            {/* Filters */}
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
                                placeholder="Rechercher par employé..."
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
                            aria-label="Filtrer par type de contrat"
                        >
                            <option value="">Tous les types</option>
                            <option value="CDI">CDI</option>
                            <option value="CDD">CDD</option>
                        </select>
                    </div>
                    <div className="col-md-3 text-md-end small text-muted">
                        <strong style={{ color: 'var(--hr-navy)' }}>{filteredContracts.length}</strong> résultat{filteredContracts.length > 1 ? 's' : ''}
                    </div>
                </div>
            </div>

            {loading ? (
                <LoadingState message="Chargement des contrats..." />
            ) : error ? null : (
                <div className="hr-card hr-table-card">
                    {filteredContracts.length === 0 ? (
                        <EmptyState
                            icon="bi-file-earmark-text"
                            title="Aucun contrat trouvé"
                            description="Ajoutez un contrat CDI ou CDD et associez-le à un collaborateur."
                            action={
                                !search && !typeFilter && (
                                    <button className="btn btn-hr-primary btn-sm" onClick={openCreateForm}>
                                        <i className="bi bi-plus-lg me-1"></i>
                                        Ajouter un contrat
                                    </button>
                                )
                            }
                        />
                    ) : (
                        <div className="table-responsive">
                            <table className="table hr-table align-middle">
                                <thead>
                                    <tr>
                                        <th>Employé</th>
                                        <th>Type</th>
                                        <th>Date de début</th>
                                        <th>Date de fin</th>
                                        <th>Statut</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredContracts.map(contract => {
                                        const status = getContractStatus(contract);
                                        return (
                                            <tr key={contract.id}>
                                                <td className="fw-semibold">
                                                    {contract.employee
                                                        ? `${contract.employee.prenom} ${contract.employee.nom}`
                                                        : 'Employé indisponible'}
                                                </td>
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
                                                <td className="text-end text-nowrap">
                                                    <button
                                                        className="btn btn-sm btn-outline-primary hr-action-btn me-2"
                                                        onClick={() => openEditForm(contract)}
                                                        aria-label={`Modifier le contrat ${contract.id}`}
                                                        title="Modifier"
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-outline-danger hr-action-btn"
                                                        onClick={() => setContractToDelete(contract)}
                                                        disabled={deletingId === contract.id}
                                                        aria-label={`Supprimer le contrat ${contract.id}`}
                                                        title="Supprimer"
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
                    title={editingContract ? 'Modifier un contrat' : 'Ajouter un contrat'}
                    onClose={closeForm}
                    onSubmit={handleSubmit}
                    saving={saving}
                    error={formError || (employeeError ? 'La liste des employés ne peut pas être chargée.' : '')}
                >
                    <div className="mb-3">
                        <label className="form-label fw-semibold small" htmlFor="contractEmployee">Employé</label>
                        <select
                            id="contractEmployee"
                            className="form-select"
                            value={form.employeeId}
                            onChange={event => setForm(current => ({
                                ...current,
                                employeeId: event.target.value
                            }))}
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
                        <label className="form-label fw-semibold small" htmlFor="contractType">Type de contrat</label>
                        <select
                            id="contractType"
                            className="form-select"
                            value={form.typeContrat}
                            onChange={event => setForm(current => ({
                                ...current,
                                typeContrat: event.target.value
                            }))}
                            required
                        >
                            <option value="CDI">CDI</option>
                            <option value="CDD">CDD</option>
                        </select>
                    </div>
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="contractStart">Date de début</label>
                            <input
                                id="contractStart"
                                type="date"
                                className="form-control"
                                value={form.dateDebut}
                                onChange={event => setForm(current => ({
                                    ...current,
                                    dateDebut: event.target.value
                                }))}
                                required
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="contractEnd">
                                Date de fin <span className="text-muted fw-normal">(optionnel pour CDI)</span>
                            </label>
                            <input
                                id="contractEnd"
                                type="date"
                                className="form-control"
                                value={form.dateFin}
                                min={form.dateDebut || undefined}
                                onChange={event => setForm(current => ({
                                    ...current,
                                    dateFin: event.target.value
                                }))}
                            />
                        </div>
                    </div>
                </AdminModal>
            )}

            {contractToDelete && (
                <ConfirmModal
                    title="Supprimer le contrat"
                    message={`Voulez-vous vraiment supprimer ce contrat ${contractToDelete.typeContrat}${contractToDelete.employee ? ` de ${contractToDelete.employee.prenom} ${contractToDelete.employee.nom}` : ''} ?`}
                    confirmLabel="Supprimer"
                    loading={deletingId === contractToDelete.id}
                    onCancel={() => setContractToDelete(null)}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    );
}

export default ContractList;
