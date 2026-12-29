import React, { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import AdminModal from '../../components/AdminModal';
import ConfirmModal from '../../components/ConfirmModal';
import { useToast } from '../../components/ToastContext';
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../../components/StatusViews';
import { getErrorMessage } from '../../utils/formatters';

function DepartmentList() {
    const { showToast } = useToast();
    const [departments, setDepartments] = useState([]);
    const [employeeCounts, setEmployeeCounts] = useState({});
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [countError, setCountError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState(null);
    const [form, setForm] = useState({ nomService: '', lieu: '' });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [departmentToDelete, setDepartmentToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const loadDepartments = useCallback(async () => {
        setLoading(true);
        setError('');
        setCountError('');

        try {
            const response = await api.get('/department');
            setDepartments(response.data);
        } catch (err) {
            setError(getErrorMessage(err, 'Erreur lors du chargement des départements.'));
            setLoading(false);
            return;
        }

        try {
            const response = await api.get('/employee', {
                params: { includeArchived: 1 }
            });
            const counts = {};

            response.data.forEach(employee => {
                const departmentId = employee.department?.id;
                if (departmentId) {
                    counts[departmentId] = (counts[departmentId] || 0) + 1;
                }
            });

            setEmployeeCounts(counts);
        } catch (err) {
            setEmployeeCounts({});
            setCountError(getErrorMessage(err, "Le nombre d'employés par département est indisponible."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDepartments();
    }, [loadDepartments]);

    const filteredDepartments = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return departments;
        return departments.filter(dep =>
            (dep.nomService || '').toLowerCase().includes(q) ||
            (dep.lieu || '').toLowerCase().includes(q)
        );
    }, [departments, search]);

    const openCreateForm = () => {
        setEditingDepartment(null);
        setForm({ nomService: '', lieu: '' });
        setFormError('');
        setShowForm(true);
    };

    const openEditForm = (department) => {
        setEditingDepartment(department);
        setForm({
            nomService: department.nomService || '',
            lieu: department.lieu || ''
        });
        setFormError('');
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;
        setShowForm(false);
        setEditingDepartment(null);
        setFormError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const trimmedName = form.nomService.trim();
        if (!trimmedName) {
            setFormError('Le nom du service est obligatoire.');
            return;
        }

        setSaving(true);
        setFormError('');

        const departmentData = {
            nomService: trimmedName,
            lieu: form.lieu.trim() || null
        };

        try {
            if (editingDepartment) {
                await api.put(`/department/${editingDepartment.id}`, departmentData);
                showToast('Département modifié avec succès.', 'success');
            } else {
                await api.post('/department', departmentData);
                showToast('Département ajouté avec succès.', 'success');
            }

            setShowForm(false);
            setEditingDepartment(null);
            await loadDepartments();
        } catch (err) {
            setFormError(getErrorMessage(err, "Erreur lors de l'enregistrement du département."));
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!departmentToDelete) return;
        setDeletingId(departmentToDelete.id);
        try {
            await api.delete(`/department/${departmentToDelete.id}`);
            showToast('Département supprimé avec succès.', 'success');
            setDepartmentToDelete(null);
            await loadDepartments();
        } catch (err) {
            showToast(getErrorMessage(err, 'Erreur lors de la suppression du département.'), 'danger');
            setDepartmentToDelete(null);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <PageHeader
                title="Gestion des départements"
                subtitle="Organisez les services de l'entreprise et leur localisation"
                icon="bi-building"
                action={
                    <button className="btn btn-hr-primary" onClick={openCreateForm}>
                        <i className="bi bi-plus-lg me-2"></i>
                        Ajouter un département
                    </button>
                }
            />

            <ErrorBanner message={error} onRetry={loadDepartments} />
            {countError && (
                <div className="alert alert-warning border-0 shadow-sm small" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {countError}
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
                                placeholder="Rechercher par nom du service ou lieu..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-6 text-md-end text-muted small">
                        <strong style={{ color: 'var(--hr-navy)' }}>{filteredDepartments.length}</strong> département{filteredDepartments.length > 1 ? 's' : ''}
                    </div>
                </div>
            </div>

            {loading ? (
                <LoadingState message="Chargement des départements..." />
            ) : error ? null : (
                <div className="hr-card hr-table-card">
                    {filteredDepartments.length === 0 ? (
                        <EmptyState
                            icon="bi-building"
                            title="Aucun département trouvé"
                            description="Créez un département pour commencer à organiser vos équipes."
                            action={
                                !search && (
                                    <button className="btn btn-hr-primary btn-sm" onClick={openCreateForm}>
                                        <i className="bi bi-plus-lg me-1"></i>
                                        Ajouter un département
                                    </button>
                                )
                            }
                        />
                    ) : (
                        <div className="table-responsive">
                            <table className="table hr-table align-middle">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nom du service</th>
                                        <th>Lieu</th>
                                        <th className="text-center">Employés rattachés</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDepartments.map(department => (
                                        <tr key={department.id}>
                                            <td className="text-muted small">#{department.id}</td>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div
                                                        className="hr-kpi-icon hr-badge-soft-sky"
                                                        style={{ width: '36px', height: '36px', fontSize: '1rem' }}
                                                    >
                                                        <i className="bi bi-building"></i>
                                                    </div>
                                                    <span className="fw-semibold">{department.nomService}</span>
                                                </div>
                                            </td>
                                            <td>
                                                {department.lieu ? (
                                                    <span className="text-muted">
                                                        <i className="bi bi-geo-alt me-1 text-primary"></i>
                                                        {department.lieu}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted">—</span>
                                                )}
                                            </td>
                                            <td className="text-center">
                                                <span className="badge hr-badge-soft-primary px-3 py-2">
                                                    {countError ? '—' : employeeCounts[department.id] || 0}
                                                </span>
                                            </td>
                                            <td className="text-end text-nowrap">
                                                <button
                                                    className="btn btn-sm btn-outline-primary hr-action-btn me-2"
                                                    onClick={() => openEditForm(department)}
                                                    aria-label={`Modifier ${department.nomService}`}
                                                    title="Modifier"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-danger hr-action-btn"
                                                    onClick={() => setDepartmentToDelete(department)}
                                                    disabled={deletingId === department.id}
                                                    aria-label={`Supprimer ${department.nomService}`}
                                                    title="Supprimer"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {showForm && (
                <AdminModal
                    title={editingDepartment ? 'Modifier le département' : 'Ajouter un département'}
                    onClose={closeForm}
                    onSubmit={handleSubmit}
                    saving={saving}
                    error={formError}
                >
                    <div className="mb-3">
                        <label className="form-label fw-semibold small" htmlFor="departmentName">
                            Nom du département
                        </label>
                        <input
                            id="departmentName"
                            className="form-control"
                            placeholder="Ex : Ressources humaines"
                            value={form.nomService}
                            onChange={event => setForm(current => ({
                                ...current,
                                nomService: event.target.value
                            }))}
                            maxLength="255"
                            required
                        />
                    </div>
                    <div>
                        <label className="form-label fw-semibold small" htmlFor="departmentLocation">
                            Lieu
                        </label>
                        <input
                            id="departmentLocation"
                            className="form-control"
                            placeholder="Ex : Casablanca, Bâtiment A"
                            value={form.lieu}
                            onChange={event => setForm(current => ({
                                ...current,
                                lieu: event.target.value
                            }))}
                            maxLength="255"
                        />
                    </div>
                </AdminModal>
            )}

            {departmentToDelete && (
                <ConfirmModal
                    title="Supprimer le département"
                    message={`Voulez-vous vraiment supprimer le département « ${departmentToDelete.nomService} » ? Les employés rattachés seront simplement détachés.`}
                    confirmLabel="Supprimer"
                    loading={deletingId === departmentToDelete.id}
                    onCancel={() => setDepartmentToDelete(null)}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    );
}

export default DepartmentList;
