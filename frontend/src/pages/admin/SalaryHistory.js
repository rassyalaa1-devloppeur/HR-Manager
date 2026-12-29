import React, { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import AdminModal from '../../components/AdminModal';
import ConfirmModal from '../../components/ConfirmModal';
import { useToast } from '../../components/ToastContext';
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../../components/StatusViews';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

function SalaryHistory() {
    const { showToast } = useToast();
    const [histories, setHistories] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [employeeError, setEmployeeError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingHistory, setEditingHistory] = useState(null);
    const [form, setForm] = useState({
        ancienSalaire: '',
        nouveauSalaire: '',
        dateModificatio: '',
        employeeId: ''
    });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [historyToDelete, setHistoryToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const loadHistories = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/salary-history');
            setHistories(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(getErrorMessage(err, "Erreur lors du chargement de l'historique des salaires."));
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
        loadHistories();
        loadEmployees();
    }, [loadHistories, loadEmployees]);

    const filteredHistories = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return histories;
        return histories.filter(item => {
            const name = item.employee
                ? `${item.employee.prenom} ${item.employee.nom}`.toLowerCase()
                : '';
            return name.includes(q);
        });
    }, [histories, search]);

    const stats = useMemo(() => {
        const total = histories.length;
        const increases = histories.filter(h => Number(h.nouveauSalaire) > Number(h.ancienSalaire)).length;
        const avgDelta = total > 0
            ? histories.reduce((sum, h) => sum + (Number(h.nouveauSalaire) - Number(h.ancienSalaire)), 0) / total
            : 0;
        return { total, increases, avgDelta };
    }, [histories]);

    const openCreateForm = () => {
        setEditingHistory(null);
        setForm({
            ancienSalaire: '',
            nouveauSalaire: '',
            dateModificatio: '',
            employeeId: ''
        });
        setFormError('');
        setShowForm(true);
    };

    const openEditForm = (history) => {
        setEditingHistory(history);
        setForm({
            ancienSalaire: String(history.ancienSalaire),
            nouveauSalaire: String(history.nouveauSalaire),
            dateModificatio: history.dateModificatio || '',
            employeeId: history.employee?.id ? String(history.employee.id) : ''
        });
        setFormError('');
        setShowForm(true);
    };

    const handleEmployeeSelect = (employeeId) => {
        const selected = employees.find(e => String(e.id) === String(employeeId));
        setForm(current => ({
            ...current,
            employeeId,
            ancienSalaire: !editingHistory && current.ancienSalaire === '' && selected?.salaire != null
                ? String(selected.salaire)
                : current.ancienSalaire
        }));
    };

    const closeForm = () => {
        if (saving) return;
        setShowForm(false);
        setFormError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setFormError('');

        const historyData = {
            ancienSalaire: Number(form.ancienSalaire),
            nouveauSalaire: Number(form.nouveauSalaire),
            dateModificatio: form.dateModificatio,
            employeeId: Number(form.employeeId)
        };

        try {
            if (editingHistory) {
                await api.put(`/salary-history/${editingHistory.id}`, historyData);
                showToast('Historique de salaire modifié avec succès.', 'success');
            } else {
                await api.post('/salary-history', historyData);
                showToast('Évolution salariale ajoutée avec succès.', 'success');
            }

            setShowForm(false);
            setEditingHistory(null);
            await loadHistories();
        } catch (err) {
            setFormError(getErrorMessage(err, "Erreur lors de l'enregistrement de l'historique."));
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!historyToDelete) return;
        setDeletingId(historyToDelete.id);
        try {
            await api.delete(`/salary-history/${historyToDelete.id}`);
            showToast('Entrée salariale supprimée avec succès.', 'success');
            setHistoryToDelete(null);
            await loadHistories();
        } catch (err) {
            showToast(getErrorMessage(err, "Erreur lors de la suppression de l'entrée."), 'danger');
            setHistoryToDelete(null);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <PageHeader
                title="Gestion des salaires"
                subtitle="Consultez et gérez l'historique des évolutions salariales"
                icon="bi-cash-stack"
                action={
                    <button className="btn btn-hr-primary" onClick={openCreateForm}>
                        <i className="bi bi-plus-lg me-2"></i>
                        Ajouter une modification
                    </button>
                }
            />

            {/* KPIs */}
            <div className="row g-3 mb-4">
                <div className="col-sm-4">
                    <div className="hr-card p-3">
                        <div className="small text-muted fw-semibold">Modifications enregistrées</div>
                        <div className="fs-4 fw-bold mt-1" style={{ color: 'var(--hr-navy)' }}>{stats.total}</div>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="hr-card p-3">
                        <div className="small text-muted fw-semibold">Augmentations</div>
                        <div className="fs-4 fw-bold mt-1 text-success">{stats.increases}</div>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="hr-card p-3">
                        <div className="small text-muted fw-semibold">Variation moyenne</div>
                        <div className={`fs-4 fw-bold mt-1 ${stats.avgDelta >= 0 ? 'text-primary' : 'text-danger'}`}>
                            {stats.avgDelta >= 0 ? '+' : ''}{formatCurrency(Math.round(stats.avgDelta))}
                        </div>
                    </div>
                </div>
            </div>

            <ErrorBanner message={error} onRetry={loadHistories} />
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
                                placeholder="Rechercher par employé..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-6 text-md-end small text-muted">
                        <strong style={{ color: 'var(--hr-navy)' }}>{filteredHistories.length}</strong> entrée{filteredHistories.length > 1 ? 's' : ''}
                    </div>
                </div>
            </div>

            {loading ? (
                <LoadingState message="Chargement de l'historique salarial..." />
            ) : error ? null : (
                <div className="hr-card hr-table-card">
                    {filteredHistories.length === 0 ? (
                        <EmptyState
                            icon="bi-cash-stack"
                            title="Aucun historique de salaire trouvé"
                            description="Enregistrez une première évolution salariale pour un employé."
                            action={
                                !search && (
                                    <button className="btn btn-hr-primary btn-sm" onClick={openCreateForm}>
                                        <i className="bi bi-plus-lg me-1"></i>
                                        Ajouter une modification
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
                                        <th>Ancien salaire</th>
                                        <th>Nouveau salaire</th>
                                        <th>Évolution</th>
                                        <th>Date de modification</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredHistories.map(history => {
                                        const diff = Number(history.nouveauSalaire) - Number(history.ancienSalaire);
                                        const pct = Number(history.ancienSalaire) > 0
                                            ? Math.round((diff / Number(history.ancienSalaire)) * 100)
                                            : null;
                                        return (
                                            <tr key={history.id}>
                                                <td className="fw-semibold">
                                                    {history.employee
                                                        ? `${history.employee.prenom} ${history.employee.nom}`
                                                        : 'Employé indisponible'}
                                                </td>
                                                <td className="text-muted">{formatCurrency(history.ancienSalaire)}</td>
                                                <td className="fw-bold" style={{ color: 'var(--hr-navy)' }}>
                                                    {formatCurrency(history.nouveauSalaire)}
                                                </td>
                                                <td>
                                                    <span className={`badge ${diff >= 0 ? 'hr-badge-soft-success' : 'hr-badge-soft-danger'} px-2 py-1`}>
                                                        <i className={`bi ${diff >= 0 ? 'bi-arrow-up-right' : 'bi-arrow-down-right'} me-1`}></i>
                                                        {diff >= 0 ? '+' : ''}{formatCurrency(diff)}
                                                        {pct !== null ? ` (${diff >= 0 ? '+' : ''}${pct}%)` : ''}
                                                    </span>
                                                </td>
                                                <td>{formatDate(history.dateModificatio)}</td>
                                                <td className="text-end text-nowrap">
                                                    <button
                                                        className="btn btn-sm btn-outline-primary hr-action-btn me-2"
                                                        onClick={() => openEditForm(history)}
                                                        aria-label={`Modifier l'historique de salaire ${history.id}`}
                                                        title="Modifier"
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-outline-danger hr-action-btn"
                                                        onClick={() => setHistoryToDelete(history)}
                                                        disabled={deletingId === history.id}
                                                        aria-label={`Supprimer l'historique de salaire ${history.id}`}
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
                    title={editingHistory ? "Modifier l'historique de salaire" : 'Ajouter une évolution salariale'}
                    onClose={closeForm}
                    onSubmit={handleSubmit}
                    saving={saving}
                    error={formError || (employeeError ? 'La liste des employés ne peut pas être chargée.' : '')}
                >
                    <div className="mb-3">
                        <label className="form-label fw-semibold small" htmlFor="salaryEmployee">Employé</label>
                        <select
                            id="salaryEmployee"
                            className="form-select"
                            value={form.employeeId}
                            onChange={event => handleEmployeeSelect(event.target.value)}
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
                    <div className="row g-3 mb-3">
                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="oldSalary">Ancien salaire (DH)</label>
                            <input
                                id="oldSalary"
                                type="number"
                                min="0"
                                step="0.01"
                                className="form-control"
                                value={form.ancienSalaire}
                                onChange={event => setForm(current => ({
                                    ...current,
                                    ancienSalaire: event.target.value
                                }))}
                                required
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="newSalary">Nouveau salaire (DH)</label>
                            <input
                                id="newSalary"
                                type="number"
                                min="0"
                                step="0.01"
                                className="form-control"
                                value={form.nouveauSalaire}
                                onChange={event => setForm(current => ({
                                    ...current,
                                    nouveauSalaire: event.target.value
                                }))}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="form-label fw-semibold small" htmlFor="salaryChangeDate">Date de modification</label>
                        <input
                            id="salaryChangeDate"
                            type="date"
                            className="form-control"
                            value={form.dateModificatio}
                            onChange={event => setForm(current => ({
                                ...current,
                                dateModificatio: event.target.value
                            }))}
                            required
                        />
                    </div>
                </AdminModal>
            )}

            {historyToDelete && (
                <ConfirmModal
                    title="Supprimer l'entrée"
                    message="Voulez-vous vraiment supprimer cette entrée de l'historique des salaires ?"
                    confirmLabel="Supprimer"
                    loading={deletingId === historyToDelete.id}
                    onCancel={() => setHistoryToDelete(null)}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    );
}

export default SalaryHistory;
