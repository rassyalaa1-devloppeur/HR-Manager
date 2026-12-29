
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import AdminModal from '../../components/AdminModal';
import ConfirmModal from '../../components/ConfirmModal';
import { useToast } from '../../components/ToastContext';
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../../components/StatusViews';
import { getDocumentUrl } from '../../utils/auth';
import {
    formatAnciennete,
    formatCurrency,
    formatDate,
    getErrorMessage,
    getInitials
} from '../../utils/formatters';

const EMPTY_FORM = {
    nom: '',
    prenom: '',
    typePoste: '',
    salaire: '',
    dateEmbauche: '',
    dateRecrutementPrevue: '',
    dernierDiplome: '',
    departmentId: ''
};

function EmployeeList() {
    const { showToast } = useToast();
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [search, setSearch] = useState('');
    const [typePoste, setTypePoste] = useState('');
    const [dernierDiplome, setDernierDiplome] = useState('');
    const [includeArchived, setIncludeArchived] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showFormModal, setShowFormModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState('');
    const [savingEmployee, setSavingEmployee] = useState(false);

    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const [accountEmployee, setAccountEmployee] = useState(null);
    const [accountForm, setAccountForm] = useState({ email: '', password: '' });
    const [accountError, setAccountError] = useState('');
    const [savingAccount, setSavingAccount] = useState(false);

    const [employeeToArchive, setEmployeeToArchive] = useState(null);
    const [updatingEmployeeId, setUpdatingEmployeeId] = useState(null);

    const loadEmployees = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/employee', {
                params: {
                    search: search.trim() || undefined,
                    typePoste: typePoste.trim() || undefined,
                    dernierDiplome: dernierDiplome.trim() || undefined,
                    includeArchived: includeArchived ? 1 : undefined
                }
            });

            setEmployees(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(getErrorMessage(err, 'Erreur lors du chargement des employés.'));
        } finally {
            setLoading(false);
        }
    }, [search, typePoste, dernierDiplome, includeArchived]);

    const loadDepartments = useCallback(async () => {
        try {
            const response = await api.get('/department');
            setDepartments(Array.isArray(response.data) ? response.data : []);
        } catch {
            setDepartments([]);
        }
    }, []);

    useEffect(() => {
        loadEmployees();
    }, [loadEmployees]);

    const stats = useMemo(() => {
        const active = employees.filter(e => !e.archive).length;
        const archived = employees.filter(e => e.archive).length;
        return { total: employees.length, active, archived };
    }, [employees]);

    const openAddForm = async () => {
        setEditingEmployee(null);
        setForm(EMPTY_FORM);
        setFormError('');
        setShowFormModal(true);
        await loadDepartments();
    };

    const openEditForm = async (employee) => {
        setEditingEmployee(employee);
        setForm({
            nom: employee.nom || '',
            prenom: employee.prenom || '',
            typePoste: employee.typePoste || '',
            salaire: employee.salaire ?? '',
            dateEmbauche: employee.dateEmbauche || '',
            dateRecrutementPrevue: employee.dateRecrutementPrevue || '',
            dernierDiplome: employee.dernierDiplome || '',
            departmentId: employee.department?.id ? String(employee.department.id) : ''
        });
        setFormError('');
        setShowFormModal(true);
        await loadDepartments();
    };

    const closeFormModal = () => {
        if (savingEmployee) return;
        setShowFormModal(false);
        setEditingEmployee(null);
        setForm(EMPTY_FORM);
        setFormError('');
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;
        setForm(current => ({ ...current, [name]: value }));
    };

    const saveEmployee = async (event) => {
        event.preventDefault();
        setSavingEmployee(true);
        setFormError('');

        const payload = {
            nom: form.nom.trim(),
            prenom: form.prenom.trim(),
            typePoste: form.typePoste.trim(),
            salaire: Number(form.salaire),
            dateEmbauche: form.dateEmbauche,
            dateRecrutementPrevue: form.dateRecrutementPrevue || null,
            dernierDiplome: form.dernierDiplome.trim(),
            departmentId: form.departmentId ? Number(form.departmentId) : null
        };

        try {
            if (editingEmployee) {
                await api.put(`/employee/${editingEmployee.id}`, payload);
                showToast('Employé modifié avec succès.', 'success');
            } else {
                await api.post('/employee', payload);
                showToast('Employé ajouté avec succès.', 'success');
            }

            setShowFormModal(false);
            setEditingEmployee(null);
            setForm(EMPTY_FORM);
            await loadEmployees();
        } catch (err) {
            setFormError(getErrorMessage(err, "Erreur lors de l'enregistrement de l'employé."));
        } finally {
            setSavingEmployee(false);
        }
    };

    const confirmArchive = async () => {
        if (!employeeToArchive) return;
        setUpdatingEmployeeId(employeeToArchive.id);

        try {
            await api.delete(`/employee/${employeeToArchive.id}`);
            showToast('Employé archivé avec succès.', 'success');
            setEmployeeToArchive(null);
            await loadEmployees();
        } catch (err) {
            showToast(getErrorMessage(err, "Erreur lors de l'archivage."), 'danger');
            setEmployeeToArchive(null);
        } finally {
            setUpdatingEmployeeId(null);
        }
    };

    const restoreEmployee = async (employee) => {
        setUpdatingEmployeeId(employee.id);

        try {
            await api.patch(`/employee/${employee.id}/restore`);
            showToast(`${employee.prenom} ${employee.nom} a été réactivé.`, 'success');
            await loadEmployees();
        } catch (err) {
            showToast(getErrorMessage(err, 'Erreur lors de la réactivation.'), 'danger');
        } finally {
            setUpdatingEmployeeId(null);
        }
    };

    const openAccountModal = (employee) => {
        setAccountEmployee(employee);
        setAccountForm({ email: '', password: '' });
        setAccountError('');
    };

    const submitAccount = async (event) => {
        event.preventDefault();

        if (accountForm.password.length < 8) {
            setAccountError('Le mot de passe doit contenir au moins 8 caractères.');
            return;
        }

        setSavingAccount(true);
        setAccountError('');

        try {
            await api.post('/user/employee-account', {
                email: accountForm.email.trim(),
                password: accountForm.password,
                employeeId: accountEmployee.id
            });

            showToast(`Compte employé créé pour ${accountEmployee.prenom} ${accountEmployee.nom}.`, 'success');
            setAccountEmployee(null);
        } catch (err) {
            setAccountError(getErrorMessage(err, 'Erreur lors de la création du compte.'));
        } finally {
            setSavingAccount(false);
        }
    };

    const hasFilters = Boolean(search || typePoste || dernierDiplome || includeArchived);

    const resetFilters = () => {
        setSearch('');
        setTypePoste('');
        setDernierDiplome('');
        setIncludeArchived(false);
    };

    return (
        <div>
            <PageHeader
                title="Gestion des employés"
                subtitle="Consultez, ajoutez, modifiez, archivez ou réactivez vos collaborateurs"
                icon="bi-people"
                action={
                    <button className="btn btn-hr-primary" onClick={openAddForm}>
                        <i className="bi bi-person-plus me-2"></i>
                        Ajouter un employé
                    </button>
                }
            />

            <div className="row g-3 mb-4">
                <div className="col-6 col-md-4">
                    <div className="hr-card p-3 d-flex align-items-center justify-content-between">
                        <div>
                            <div className="small text-muted fw-semibold">Affichés</div>
                            <div className="fs-4 fw-bold" style={{ color: 'var(--hr-navy)' }}>{stats.total}</div>
                        </div>
                        <div className="hr-kpi-icon hr-badge-soft-sky" style={{ width: '42px', height: '42px' }}>
                            <i className="bi bi-people"></i>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-md-4">
                    <div className="hr-card p-3 d-flex align-items-center justify-content-between">
                        <div>
                            <div className="small text-muted fw-semibold">Actifs</div>
                            <div className="fs-4 fw-bold text-success">{stats.active}</div>
                        </div>
                        <div className="hr-kpi-icon hr-badge-soft-success" style={{ width: '42px', height: '42px' }}>
                            <i className="bi bi-person-check"></i>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="hr-card p-3 d-flex align-items-center justify-content-between">
                        <div>
                            <div className="small text-muted fw-semibold">Archivés (dans la liste)</div>
                            <div className="fs-4 fw-bold text-secondary">{stats.archived}</div>
                        </div>
                        <div className="hr-kpi-icon hr-badge-soft-secondary" style={{ width: '42px', height: '42px' }}>
                            <i className="bi bi-archive"></i>
                        </div>
                    </div>
                </div>
            </div>

            <div className="hr-card p-3 p-md-4 mb-4">
                <div className="row g-3 align-items-end">
                    <div className="col-md-4">
                        <label className="form-label small fw-semibold" htmlFor="empFilterSearch">
                            Recherche
                        </label>
                        <div className="input-group">
                            <span className="input-group-text bg-light border-end-0 text-muted">
                                <i className="bi bi-search"></i>
                            </span>
                            <input
                                id="empFilterSearch"
                                className="form-control border-start-0"
                                placeholder="Nom ou prénom..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="col-md-3">
                        <label className="form-label small fw-semibold" htmlFor="empFilterPoste">
                            Filtre par poste
                        </label>
                        <input
                            id="empFilterPoste"
                            className="form-control"
                            placeholder="Ex : Développeur"
                            value={typePoste}
                            onChange={e => setTypePoste(e.target.value)}
                        />
                    </div>

                    <div className="col-md-3">
                        <label className="form-label small fw-semibold" htmlFor="empFilterDiplome">
                            Filtre par diplôme
                        </label>
                        <input
                            id="empFilterDiplome"
                            className="form-control"
                            placeholder="Ex : Master, Licence"
                            value={dernierDiplome}
                            onChange={e => setDernierDiplome(e.target.value)}
                        />
                    </div>

                    <div className="col-md-2 d-flex flex-column gap-2">
                        <div className="form-check form-switch">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="archived"
                                checked={includeArchived}
                                onChange={e => setIncludeArchived(e.target.checked)}
                            />
                            <label className="form-check-label small fw-semibold" htmlFor="archived">
                                Archives
                            </label>
                        </div>

                        {hasFilters && (
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={resetFilters}
                            >
                                Réinitialiser
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <ErrorBanner message={error} onRetry={loadEmployees} />

            {loading ? (
                <LoadingState message="Chargement des employés..." />
            ) : error ? null : (
                <div className="hr-card hr-table-card">
                    {employees.length === 0 ? (
                        <EmptyState
                            icon="bi-people"
                            title="Aucun employé trouvé"
                            description={hasFilters
                                ? 'Aucun collaborateur ne correspond à vos critères de recherche.'
                                : 'Commencez par ajouter votre premier employé.'}
                            action={
                                !hasFilters && (
                                    <button className="btn btn-hr-primary btn-sm" onClick={openAddForm}>
                                        <i className="bi bi-plus-lg me-1"></i>
                                        Ajouter un employé
                                    </button>
                                )
                            }
                        />
                    ) : (
                        <div className="table-responsive">
                            <table className="table hr-table align-middle">
                                <thead>
                                    <tr>
                                        <th>Collaborateur</th>
                                        <th>Poste</th>
                                        <th>Département</th>
                                        <th>Diplôme</th>
                                        <th>Ancienneté</th>
                                        <th>Salaire</th>
                                        <th>Statut</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {employees.map(employee => (
                                        <tr key={employee.id} className={employee.archive ? 'opacity-75' : ''}>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="hr-avatar">
                                                        {getInitials(employee.prenom, employee.nom)}
                                                    </div>
                                                    <div>
                                                        <div className="fw-semibold text-dark">
                                                            {employee.prenom} {employee.nom}
                                                        </div>
                                                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                            ID #{employee.id} • Embauché le {formatDate(employee.dateEmbauche)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="badge hr-badge-soft-sky">
                                                    {employee.typePoste}
                                                </span>
                                            </td>

                                            <td>{employee.department?.nomService || '—'}</td>
                                            <td>{employee.dernierDiplome || '—'}</td>

                                            <td className="small text-muted">
                                                {formatAnciennete(employee.anciennete)}
                                            </td>

                                            <td className="fw-semibold" style={{ color: 'var(--hr-navy)' }}>
                                                {formatCurrency(employee.salaire)}
                                            </td>

                                            <td>
                                                <span className={`badge ${employee.archive ? 'hr-badge-soft-secondary' : 'hr-badge-soft-success'} px-2 py-1`}>
                                                    {employee.archive ? 'Archivé' : 'Actif'}
                                                </span>
                                            </td>

                                            <td className="text-end text-nowrap">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-info hr-action-btn me-1"
                                                    onClick={() => setSelectedEmployee(employee)}
                                                    title="Consulter les détails"
                                                    aria-label={`Détails ${employee.prenom} ${employee.nom}`}
                                                >
                                                    <i className="bi bi-eye"></i>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary hr-action-btn me-1"
                                                    onClick={() => openEditForm(employee)}
                                                    title="Modifier"
                                                    aria-label={`Modifier ${employee.prenom} ${employee.nom}`}
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-secondary hr-action-btn me-1"
                                                    onClick={() => openAccountModal(employee)}
                                                    title="Créer un compte de connexion"
                                                    aria-label={`Créer un compte pour ${employee.prenom} ${employee.nom}`}
                                                >
                                                    <i className="bi bi-key"></i>
                                                </button>

                                                {employee.archive ? (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-success hr-action-btn"
                                                        onClick={() => restoreEmployee(employee)}
                                                        title="Réactiver"
                                                        aria-label={`Restaurer ${employee.prenom} ${employee.nom}`}
                                                        disabled={updatingEmployeeId === employee.id}
                                                    >
                                                        {updatingEmployeeId === employee.id
                                                            ? <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                                            : <i className="bi bi-arrow-counterclockwise"></i>}
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger hr-action-btn"
                                                        onClick={() => setEmployeeToArchive(employee)}
                                                        title="Archiver / Désactiver"
                                                        aria-label={`Désactiver ${employee.prenom} ${employee.nom}`}
                                                        disabled={updatingEmployeeId === employee.id}
                                                    >
                                                        <i className="bi bi-person-x"></i>
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {showFormModal && (
                <AdminModal
                    title={editingEmployee ? 'Modifier un employé' : 'Ajouter un employé'}
                    onClose={closeFormModal}
                    onSubmit={saveEmployee}
                    saving={savingEmployee}
                    error={formError}
                    size="modal-lg"
                    submitLabel={editingEmployee ? 'Enregistrer les modifications' : "Enregistrer l'employé"}
                >
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeePrenom">Prénom</label>
                            <input
                                id="employeePrenom"
                                name="prenom"
                                className="form-control"
                                value={form.prenom}
                                onChange={handleFormChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeeNom">Nom</label>
                            <input
                                id="employeeNom"
                                name="nom"
                                className="form-control"
                                value={form.nom}
                                onChange={handleFormChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeeTypePoste">Type de poste</label>
                            <input
                                id="employeeTypePoste"
                                name="typePoste"
                                className="form-control"
                                value={form.typePoste}
                                onChange={handleFormChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeeSalaire">Salaire (DH)</label>
                            <input
                                id="employeeSalaire"
                                name="salaire"
                                type="number"
                                min="0"
                                step="0.01"
                                className="form-control"
                                value={form.salaire}
                                onChange={handleFormChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeeDateEmbauche">
                                Date d&apos;embauche
                            </label>
                            <input
                                id="employeeDateEmbauche"
                                name="dateEmbauche"
                                type="date"
                                className="form-control"
                                value={form.dateEmbauche}
                                onChange={handleFormChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeeDateRecrutementPrevue">
                                Date de recrutement prévue
                            </label>
                            <input
                                id="employeeDateRecrutementPrevue"
                                name="dateRecrutementPrevue"
                                type="date"
                                className="form-control"
                                value={form.dateRecrutementPrevue}
                                onChange={handleFormChange}
                            />
                            <div className="form-text">
                                Facultatif : renseignez cette date si le recrutement est prévu prochainement.
                            </div>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeeDiplome">Dernier diplôme</label>
                            <input
                                id="employeeDiplome"
                                name="dernierDiplome"
                                className="form-control"
                                value={form.dernierDiplome}
                                onChange={handleFormChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold small" htmlFor="employeeDepartment">
                                Département
                            </label>
                            <select
                                id="employeeDepartment"
                                name="departmentId"
                                className="form-select"
                                value={form.departmentId}
                                onChange={handleFormChange}
                            >
                                <option value="">Sans département</option>
                                {departments.map(department => (
                                    <option key={department.id} value={department.id}>
                                        {department.nomService}{department.lieu ? ` — ${department.lieu}` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </AdminModal>
            )}

            {selectedEmployee && (
                <AdminModal
                    title="Détails de l'employé"
                    onClose={() => setSelectedEmployee(null)}
                    size="modal-lg"
                >
                    <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom flex-wrap">
                        <div className="hr-avatar hr-avatar-lg">
                            {getInitials(selectedEmployee.prenom, selectedEmployee.nom)}
                        </div>

                        <div className="flex-grow-1 min-w-0">
                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                <h4 className="fw-bold mb-0" style={{ color: 'var(--hr-navy)' }}>
                                    {selectedEmployee.prenom} {selectedEmployee.nom}
                                </h4>
                                <span className={`badge ${selectedEmployee.archive ? 'hr-badge-soft-secondary' : 'hr-badge-soft-success'}`}>
                                    {selectedEmployee.archive ? 'Archivé' : 'Actif'}
                                </span>
                            </div>
                            <p className="text-muted mb-0 mt-1">{selectedEmployee.typePoste}</p>
                        </div>

                        <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => {
                                const emp = selectedEmployee;
                                setSelectedEmployee(null);
                                openEditForm(emp);
                            }}
                        >
                            <i className="bi bi-pencil me-1"></i>
                            Modifier
                        </button>
                    </div>

                    <div className="row g-3">
                        <div className="col-sm-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Département</div>
                                <div className="fw-semibold">
                                    {selectedEmployee.department?.nomService || 'Non affecté'}
                                    {selectedEmployee.department?.lieu && (
                                        <span className="text-muted fw-normal"> ({selectedEmployee.department.lieu})</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="col-sm-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Salaire mensuel actuel</div>
                                <div className="fw-bold text-success">
                                    {formatCurrency(selectedEmployee.salaire)}
                                </div>
                            </div>
                        </div>

                        <div className="col-sm-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Date d&apos;embauche</div>
                                <div className="fw-semibold">{formatDate(selectedEmployee.dateEmbauche)}</div>
                            </div>
                        </div>

                        <div className="col-sm-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Date de recrutement prévue</div>
                                <div className="fw-semibold">
                                    {selectedEmployee.dateRecrutementPrevue
                                        ? formatDate(selectedEmployee.dateRecrutementPrevue)
                                        : 'Non renseignée'}
                                </div>
                            </div>
                        </div>

                        <div className="col-sm-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Ancienneté</div>
                                <div className="fw-semibold">{formatAnciennete(selectedEmployee.anciennete)}</div>
                            </div>
                        </div>

                        <div className="col-sm-6">
                            <div className="hr-info-tile">
                                <div className="small text-muted mb-1">Dernier diplôme</div>
                                <div className="fw-semibold">{selectedEmployee.dernierDiplome || '—'}</div>
                            </div>
                        </div>

                        {selectedEmployee.documentDernierDiplome && (
                            <div className="col-12">
                                <div className="hr-info-tile d-flex align-items-center justify-content-between gap-2 flex-wrap">
                                    <div>
                                        <div className="small text-muted mb-1">Dernier document diplôme (PDF)</div>
                                        <div className="fw-semibold">
                                            <i className="bi bi-file-earmark-pdf text-danger me-2"></i>
                                            {selectedEmployee.documentDernierDiplome.nomFichier}
                                        </div>
                                        <div className="small text-muted">
                                            Ajouté le {formatDate(selectedEmployee.documentDernierDiplome.dateAjout)}
                                        </div>
                                    </div>

                                    <a
                                        href={getDocumentUrl(selectedEmployee.documentDernierDiplome.url)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-primary"
                                    >
                                        <i className="bi bi-box-arrow-up-right me-1"></i>
                                        Ouvrir le PDF
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </AdminModal>
            )}

            {accountEmployee && (
                <AdminModal
                    title={`Créer un compte pour ${accountEmployee.prenom} ${accountEmployee.nom}`}
                    onClose={() => !savingAccount && setAccountEmployee(null)}
                    onSubmit={submitAccount}
                    saving={savingAccount}
                    error={accountError}
                    submitLabel="Créer le compte"
                >
                    <p className="text-muted small mb-3">
                        Crée un compte de connexion.
                    </p>

                    <div className="mb-3">
                        <label className="form-label fw-semibold small" htmlFor="accountEmail">
                            Adresse email de connexion
                        </label>
                        <input
                            id="accountEmail"
                            type="email"
                            className="form-control"
                            placeholder="employe@entreprise.com"
                            value={accountForm.email}
                            onChange={e => setAccountForm(current => ({ ...current, email: e.target.value }))}
                            required
                        />
                    </div>

                    <div>
                        <label className="form-label fw-semibold small" htmlFor="accountPassword">
                            Mot de passe initial (8 caractères minimum)
                        </label>
                        <input
                            id="accountPassword"
                            type="password"
                            minLength="8"
                            className="form-control"
                            placeholder="••••••••"
                            value={accountForm.password}
                            onChange={e => setAccountForm(current => ({ ...current, password: e.target.value }))}
                            required
                        />
                    </div>
                </AdminModal>
            )}

            {employeeToArchive && (
                <ConfirmModal
                    title="Archiver l'employé"
                    message={`Voulez-vous désactiver ${employeeToArchive.prenom} ${employeeToArchive.nom} ? Vous pourrez le réactiver ultérieurement depuis les archives.`}
                    confirmLabel="Archiver"
                    loading={updatingEmployeeId === employeeToArchive.id}
                    onCancel={() => setEmployeeToArchive(null)}
                    onConfirm={confirmArchive}
                />
            )}
        </div>
    );
}

export default EmployeeList;
