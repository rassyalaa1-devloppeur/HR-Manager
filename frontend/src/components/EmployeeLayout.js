import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearSession, getSessionInfo } from '../utils/auth';

const PAGE_TITLES = {
    '/employee/dashboard': { title: 'Tableau de bord', subtitle: 'Bienvenue sur votre espace personnel' },
    '/employee/profile': { title: 'Mon Profil', subtitle: 'Informations personnelles et professionnelles' },
    '/employee/documents': { title: 'Mes Documents', subtitle: 'Consultez et téléchargez vos fichiers PDF' },
    '/employee/contracts': { title: 'Mes Contrats', subtitle: 'Situation contractuelle' },
    '/employee/salaries': { title: 'Mon Historique Salarial', subtitle: 'Suivi de rémunération' },
    '/employee/settings': { title: 'Paramètres', subtitle: 'Informations de session et compte' }
};

function EmployeeLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const session = getSessionInfo();
    const pageMeta = PAGE_TITLES[location.pathname] || {
        title: 'Espace Employé',
        subtitle: 'HR Manager'
    };

    const handleLogout = () => {
        clearSession();
        navigate('/login');
    };

    const links = [
        { path: '/employee/dashboard', icon: 'bi-grid-1x2', label: 'Dashboard' },
        { path: '/employee/profile', icon: 'bi-person-badge', label: 'Mon Profil' },
        { path: '/employee/documents', icon: 'bi-file-earmark-pdf', label: 'Mes Documents' },
        { path: '/employee/contracts', icon: 'bi-file-earmark-text', label: 'Mes Contrats' },
        { path: '/employee/salaries', icon: 'bi-cash-stack', label: 'Mon Historique Salarial' },
        { path: '/employee/settings', icon: 'bi-gear', label: 'Paramètres' }
    ];

    return (
        <div className="hr-shell">
            <div
                className={`hr-sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(false)}
            ></div>

            <aside className={`hr-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Menu employé">
                <div className="hr-sidebar-brand">
                    <div className="hr-brand-icon">
                        <i className="bi bi-people-fill"></i>
                    </div>
                    <div className="min-w-0">
                        <h1 className="hr-brand-title">HR Manager</h1>
                        <p className="hr-brand-subtitle">Espace Employé</p>
                    </div>
                </div>

                <nav className="hr-sidebar-nav">
                    {links.map(link => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) => `hr-nav-link ${isActive ? 'active' : ''}`}
                        >
                            <i className={`bi ${link.icon}`}></i>
                            <span>{link.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="hr-sidebar-footer">
                    <button onClick={handleLogout} className="hr-logout-btn" type="button">
                        <i className="bi bi-box-arrow-right"></i>
                        <span>Déconnexion</span>
                    </button>
                </div>
            </aside>

            <main className="hr-main">
                <header className="hr-topbar">
                    <div className="d-flex align-items-center gap-3 min-w-0">
                        <button
                            type="button"
                            className="hr-menu-toggle"
                            aria-label="Ouvrir le menu"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <i className="bi bi-list"></i>
                        </button>
                        <div className="min-w-0">
                            <h2 className="hr-topbar-title text-truncate">{pageMeta.title}</h2>
                            <p className="hr-topbar-subtitle text-truncate d-none d-sm-block">
                                {pageMeta.subtitle}
                            </p>
                        </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <span className="badge hr-badge-soft-sky d-none d-md-inline-flex align-items-center gap-1 px-2 py-2">
                            <i className="bi bi-person-check"></i>
                            ROLE_EMPLOYEE
                        </span>
                        <div className="hr-user-chip">
                            <div className="hr-avatar">EM</div>
                            <div className="d-none d-sm-block text-start" style={{ lineHeight: 1.2 }}>
                                <div className="small fw-bold" style={{ color: 'var(--hr-navy)' }}>
                                    Collaborateur
                                </div>
                                {session.email && (
                                    <div className="text-muted text-truncate" style={{ fontSize: '0.72rem', maxWidth: '150px' }}>
                                        {session.email}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="hr-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default EmployeeLayout;
