
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { DonutChartCard, HorizontalBarChartCard } from '../../components/Charts';
import { ErrorBanner, LoadingState, PageHeader } from '../../components/StatusViews';
import { formatCurrency, formatDate, getErrorMessage, getInitials } from '../../utils/formatters';

function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/dashboard');
            setData(response.data);
        } catch (err) {
            setError(getErrorMessage(err, 'Erreur lors du chargement du dashboard.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    if (loading) {
        return <LoadingState message="Chargement du tableau de bord RH..." />;
    }

    if (error) {
        return (
            <div>
                <PageHeader title="Tableau de bord RH" icon="bi-speedometer2" />
                <ErrorBanner message={error} onRetry={loadDashboard} />
            </div>
        );
    }

    if (!data) {
        return null;
    }

    const departments = Array.isArray(data.employesParDepartement)
        ? data.employesParDepartement
        : [];

    const realDepartmentsCount = departments.filter(
        d => d.department !== 'Sans département'
    ).length;

    const salaryByPostEntries = Object.entries(data.masseSalarialeParPoste || {})
        .map(([label, value]) => ({
            label,
            value: Number(value || 0)
        }))
        .sort((a, b) => b.value - a.value);

    const deptChartItems = departments
        .filter(item => Number(item.nombreEmployes || 0) > 0)
        .map(item => ({
            label: item.department,
            value: Number(item.nombreEmployes || 0)
        }));

    const recentHires = Array.isArray(data.recrutementsRecents)
        ? data.recrutementsRecents
        : [];

    const upcomingRecruitments = Array.isArray(data.recrutementsProchains)
        ? data.recrutementsProchains
        : [];

    const expiringContracts = Array.isArray(data.contratsProchesExpiration)
        ? data.contratsProchesExpiration
        : [];

    const kpis = [
        {
            label: 'Total des employés',
            value: data.totalEmployes ?? 0,
            hint: 'Employés actifs',
            icon: 'bi-people-fill',
            bg: '#dbeafe',
            color: '#1d4ed8',
            link: '/admin/employees'
        },
        {
            label: 'Masse salariale totale',
            value: formatCurrency(data.masseSalarialeTotale ?? 0),
            hint: 'Mensuelle cumulée',
            icon: 'bi-cash-stack',
            bg: '#d1fae5',
            color: '#047857',
            link: '/admin/salaries'
        },
        {
            label: 'Départements',
            value: realDepartmentsCount,
            hint: 'Services enregistrés',
            icon: 'bi-building',
            bg: '#e0f2fe',
            color: '#0369a1',
            link: '/admin/departments'
        },
        {
            label: 'Contrats à échéance',
            value: expiringContracts.length,
            hint: 'Dans les 30 prochains jours',
            icon: 'bi-calendar-event',
            bg: '#fef3c7',
            color: '#b45309',
            link: '/admin/contracts'
        }
    ];

    return (
        <div>
            <PageHeader
                title="Dashboard Administrateur"
                subtitle="Synthèse en temps réel des effectifs, départements, salaires et échéances"
                icon="bi-speedometer2"
                action={
                    <button
                        type="button"
                        className="btn btn-outline-primary btn-sm px-3 py-2"
                        onClick={loadDashboard}
                    >
                        <i className="bi bi-arrow-clockwise me-2"></i>
                        Actualiser
                    </button>
                }
            />

            {/* KPI Cards */}
            <div className="row g-3 mb-4">
                {kpis.map(kpi => (
                    <div key={kpi.label} className="col-sm-6 col-xl-3">
                        <Link to={kpi.link} className="text-decoration-none">
                            <div className="hr-card hr-card-hover hr-kpi-card h-100">
                                <div className="d-flex justify-content-between align-items-start gap-3">
                                    <div className="min-w-0">
                                        <div className="hr-kpi-label mb-2">{kpi.label}</div>
                                        <div className="hr-kpi-value text-truncate">{kpi.value}</div>
                                        <div className="small text-muted mt-2">{kpi.hint}</div>
                                    </div>

                                    <div
                                        className="hr-kpi-icon"
                                        style={{ backgroundColor: kpi.bg, color: kpi.color }}
                                    >
                                        <i className={`bi ${kpi.icon}`}></i>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="row g-4 mb-4">
                <div className="col-lg-6">
                    <DonutChartCard
                        title="Répartition par département"
                        subtitle="Distribution des employés actifs par service"
                        items={deptChartItems}
                    />
                </div>

                <div className="col-lg-6">
                    <HorizontalBarChartCard
                        title="Masse salariale par poste"
                        subtitle="Cumul des salaires mensuels par intitulé de poste"
                        items={salaryByPostEntries}
                    />
                </div>
            </div>

            {/* Recent Hires & Expiring Contracts */}
            <div className="row g-4 mb-4">
                <div className="col-lg-6">
                    <div className="hr-card hr-table-card h-100 d-flex flex-column">
                        <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
                            <div>
                                <h5 className="fw-bold mb-1" style={{ color: 'var(--hr-navy)' }}>
                                    Recrutements récents
                                </h5>
                                <p className="text-muted small mb-0">
                                    Embauches des 30 derniers jours
                                </p>
                            </div>

                            <span className="badge hr-badge-soft-success px-2 py-2">
                                {recentHires.length} nouveau{recentHires.length > 1 ? 'x' : ''}
                            </span>
                        </div>

                        <div className="flex-grow-1">
                            {recentHires.length === 0 ? (
                                <div className="text-center text-muted small py-5 px-3">
                                    <i className="bi bi-person-plus fs-2 d-block mb-2 opacity-50"></i>
                                    Aucun recrutement au cours des 30 derniers jours.
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table hr-table align-middle">
                                        <thead>
                                            <tr>
                                                <th>Collaborateur</th>
                                                <th>Poste</th>
                                                <th className="text-end">Date</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {recentHires.map(emp => (
                                                <tr key={emp.id}>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <div
                                                                className="hr-avatar"
                                                                style={{
                                                                    width: '32px',
                                                                    height: '32px',
                                                                    fontSize: '0.72rem'
                                                                }}
                                                            >
                                                                {getInitials(emp.prenom, emp.nom)}
                                                            </div>

                                                            <span className="fw-semibold">
                                                                {emp.prenom} {emp.nom}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <span className="badge hr-badge-soft-sky">
                                                            {emp.typePoste || 'Non défini'}
                                                        </span>
                                                    </td>

                                                    <td className="text-end text-muted small">
                                                        {formatDate(emp.dateEmbauche)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="hr-card hr-table-card h-100 d-flex flex-column">
                        <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
                            <div>
                                <h5 className="fw-bold mb-1" style={{ color: 'var(--hr-navy)' }}>
                                    Contrats proches de l&apos;expiration
                                </h5>
                                <p className="text-muted small mb-0">
                                    Échéances dans les 30 prochains jours
                                </p>
                            </div>

                            <span className={`badge ${expiringContracts.length > 0 ? 'hr-badge-soft-warning' : 'hr-badge-soft-secondary'} px-2 py-2`}>
                                {expiringContracts.length} alerte{expiringContracts.length > 1 ? 's' : ''}
                            </span>
                        </div>

                        <div className="flex-grow-1">
                            {expiringContracts.length === 0 ? (
                                <div className="text-center text-muted small py-5 px-3">
                                    <i className="bi bi-check-circle fs-2 d-block mb-2 text-success opacity-75"></i>
                                    Aucun contrat n&apos;expire dans les 30 prochains jours.
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table hr-table align-middle">
                                        <thead>
                                            <tr>
                                                <th>Employé</th>
                                                <th>Contrat</th>
                                                <th className="text-end">Date de fin</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {expiringContracts.map(contract => (
                                                <tr key={contract.id}>
                                                    <td className="fw-semibold">
                                                        {contract.employee
                                                            ? `${contract.employee.prenom} ${contract.employee.nom}`
                                                            : 'Employé inconnu'}
                                                    </td>

                                                    <td>
                                                        <span className={`badge ${contract.typeContrat === 'CDI' ? 'hr-badge-soft-primary' : 'hr-badge-soft-warning'}`}>
                                                            {contract.typeContrat}
                                                        </span>
                                                    </td>

                                                    <td className="text-end text-danger fw-semibold small">
                                                        {formatDate(contract.dateFin)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Upcoming Recruitments */}
            <div className="hr-card hr-table-card mb-4">
                <div className="p-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div>
                        <h5 className="fw-bold mb-1" style={{ color: 'var(--hr-navy)' }}>
                            <i className="bi bi-calendar2-check text-primary me-2"></i>
                            Recrutements prochains
                        </h5>
                        <p className="text-muted small mb-0">
                            Employés dont la date de recrutement est prévue dans les 30 prochains jours
                        </p>
                    </div>

                    <span className={`badge ${upcomingRecruitments.length > 0 ? 'hr-badge-soft-warning' : 'hr-badge-soft-secondary'} px-3 py-2`}>
                        {upcomingRecruitments.length} recrutement{upcomingRecruitments.length > 1 ? 's' : ''}
                    </span>
                </div>

                {upcomingRecruitments.length === 0 ? (
                    <div className="text-center text-muted small py-5 px-3">
                        <i className="bi bi-calendar-check fs-2 d-block mb-2 opacity-50"></i>
                        Aucun recrutement prévu dans les 30 prochains jours.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table hr-table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th>Collaborateur</th>
                                    <th>Poste</th>
                                    <th>Date prévue</th>
                                    <th className="text-end">Délai restant</th>
                                </tr>
                            </thead>

                            <tbody>
                                {upcomingRecruitments.map(emp => (
                                    <tr key={emp.id}>
                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="hr-avatar">
                                                    {getInitials(emp.prenom, emp.nom)}
                                                </div>

                                                <div>
                                                    <div className="fw-semibold text-dark">
                                                        {emp.prenom} {emp.nom}
                                                    </div>
                                                    <div className="small text-muted">
                                                        ID #{emp.id}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="badge hr-badge-soft-sky">
                                                {emp.typePoste || 'Non défini'}
                                            </span>
                                        </td>

                                        <td className="fw-semibold">
                                            {formatDate(emp.dateRecrutementPrevue)}
                                        </td>

                                        <td className="text-end">
                                            <span className={`badge ${Number(emp.joursRestants) <= 7 ? 'hr-badge-soft-warning' : 'hr-badge-soft-success'} px-3 py-2`}>
                                                {Number(emp.joursRestants) === 0
                                                    ? "Aujourd'hui"
                                                    : `${emp.joursRestants} jour${Number(emp.joursRestants) > 1 ? 's' : ''}`}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Department Summary Table */}
            <div className="hr-card hr-table-card">
                <div className="p-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div>
                        <h5 className="fw-bold mb-1" style={{ color: 'var(--hr-navy)' }}>
                            Synthèse par département
                        </h5>
                        <p className="text-muted small mb-0">
                            Effectifs actifs et masse salariale mensuelle par service
                        </p>
                    </div>

                    <Link to="/admin/departments" className="btn btn-sm btn-outline-primary">
                        Gérer les départements
                    </Link>
                </div>

                <div className="table-responsive">
                    <table className="table hr-table align-middle">
                        <thead>
                            <tr>
                                <th>Département</th>
                                <th className="text-center">Nombre d&apos;employés</th>
                                <th className="text-end">Masse salariale</th>
                            </tr>
                        </thead>

                        <tbody>
                            {departments.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="text-center text-muted py-4">
                                        Aucun département trouvé.
                                    </td>
                                </tr>
                            ) : (
                                departments.map((item, index) => (
                                    <tr key={`${item.department}-${index}`}>
                                        <td className="fw-semibold">
                                            <i className="bi bi-building text-primary me-2"></i>
                                            {item.department}
                                        </td>

                                        <td className="text-center">
                                            <span className="badge hr-badge-soft-sky px-3 py-2">
                                                {item.nombreEmployes}
                                            </span>
                                        </td>

                                        <td className="text-end fw-bold" style={{ color: 'var(--hr-navy)' }}>
                                            {formatCurrency(item.masseSalariale)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
