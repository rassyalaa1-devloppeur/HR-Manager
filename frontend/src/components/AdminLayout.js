import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearSession, getSessionInfo } from '../utils/auth';

const PAGE_TITLES = {
    '/admin/dashboard': { title: 'Tableau de bord RH', subtitle: "Vue d'ensemble des indicateurs clés" },
    '/admin/employees': { title: 'Gestion des employés', subtitle: 'Effectifs, profils et comptes' },
    '/admin/departments': { title: 'Gestion des départements', subtitle: 'Organisation et localisation des services' },
    '/admin/contracts': { title: 'Gestion des contrats', subtitle: 'Suivi des CDI, CDD et échéances' },
    '/admin/salaries': { title: 'Gestion des salaires', subtitle: 'Historique et évolutions salariales' },
    '/admin/documents': { title: 'Gestion des documents', subtitle: 'Dossiers PDF des collaborateurs' },
    '/admin/settings': { title: 'Paramètres', subtitle: 'Informations de session et configuration' }
};

function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const session = getSessionInfo();
    const pageMeta = PAGE_TITLES[location.pathname] || {
        title: 'Espace Administration',
        subtitle: 'HR Manager'
    };

    const handleLogout = () => {
        clearSession();
        navigate('/login');
    };

    const links = [
        { path: '/admin/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
        { path: '/admin/employees', icon: 'bi-people', label: 'Employés' },
        { path: '/admin/departments', icon: 'bi-building', label: 'Départements' },
        { path: '/admin/contracts', icon: 'bi-file-earmark-text', label: 'Contrats' },
        { path: '/admin/salaries', icon: 'bi-cash-stack', label: 'Salaires' },
        { path: '/admin/documents', icon: 'bi-folder2-open', label: 'Documents' },
        { path: '/admin/settings', icon: 'bi-gear', label: 'Paramètres' }
    ];

    return (
        <div className="hr-shell">
            <div
                className={`hr-sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(false)}
            ></div>

            <aside className={`hr-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Menu administration">
                <div className="hr-sidebar-brand">
                    <div className="hr-brand-icon">
                        <i className="bi bi-people-fill"></i>
                    </div>
                    <div className="min-w-0">
                        <h1 className="hr-brand-title">HR Manager</h1>
                        <p className="hr-brand-subtitle">Administration RH</p>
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
                        <span className="badge hr-badge-soft-primary d-none d-md-inline-flex align-items-center gap-1 px-2 py-2">
                            <i className="bi bi-shield-check"></i>
                            ROLE_ADMIN
                        </span>
                        <div className="hr-user-chip">
                            <div className="hr-avatar">AD</div>
                            <div className="d-none d-sm-block text-start" style={{ lineHeight: 1.2 }}>
                                <div className="small fw-bold" style={{ color: 'var(--hr-navy)' }}>
                                    Administrateur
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

export default AdminLayout;
