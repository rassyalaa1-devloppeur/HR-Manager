import React from 'react';

export function PageHeader({ title, subtitle, icon, action }) {
    return (
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
            <div className="d-flex align-items-center gap-3">
                {icon && (
                    <div
                        className="hr-kpi-icon hr-badge-soft-sky d-none d-sm-flex"
                        style={{ width: '46px', height: '46px' }}
                    >
                        <i className={`bi ${icon}`}></i>
                    </div>
                )}
                <div>
                    <h2 className="fw-bold mb-1" style={{ color: 'var(--hr-navy)', fontSize: '1.55rem' }}>
                        {title}
                    </h2>
                    {subtitle && <p className="text-muted mb-0 small">{subtitle}</p>}
                </div>
            </div>
            {action && <div>{action}</div>}
        </div>
    );
}

export function LoadingState({ message = 'Chargement des données...' }) {
    return (
        <div className="hr-card p-5 text-center">
            <div className="spinner-border text-primary mb-3" role="status">
                <span className="visually-hidden">Chargement...</span>
            </div>
            <p className="text-muted mb-0">{message}</p>
        </div>
    );
}

export function EmptyState({ icon = 'bi-inbox', title, description, action }) {
    return (
        <div className="text-center py-5 px-3">
            <div
                className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle hr-badge-soft-sky"
                style={{ width: '64px', height: '64px', fontSize: '1.7rem' }}
            >
                <i className={`bi ${icon}`}></i>
            </div>
            <h6 className="fw-bold text-dark mb-1">{title}</h6>
            {description && <p className="text-muted small mb-3 mx-auto" style={{ maxWidth: '420px' }}>{description}</p>}
            {action && <div>{action}</div>}
        </div>
    );
}

export function ErrorBanner({ message, onRetry }) {
    if (!message) return null;
    return (
        <div className="alert alert-danger border-0 shadow-sm d-flex align-items-center justify-content-between gap-3 flex-wrap rounded-3" role="alert">
            <div className="d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-octagon-fill fs-5"></i>
                <span>{message}</span>
            </div>
            {onRetry && (
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Réessayer
                </button>
            )}
        </div>
    );
}

export function AccessDeniedCard({
    title = 'Accès restreint par le serveur',
    endpoint,
    description
}) {
    return (
        <div className="hr-card p-5 text-center">
            <div
                className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle hr-badge-soft-warning"
                style={{ width: '72px', height: '72px', fontSize: '2rem' }}
            >
                <i className="bi bi-shield-lock"></i>
            </div>
            <h4 className="fw-bold mb-2" style={{ color: 'var(--hr-navy)' }}>{title}</h4>
            <p className="text-muted mx-auto mb-3" style={{ maxWidth: '560px' }}>
                {description}
            </p>
            {endpoint && (
                <div className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill bg-light border small text-muted">
                    <i className="bi bi-hdd-network"></i>
                    <span>API : <code>{endpoint}</code> — HTTP 403 (ROLE_ADMIN requis)</span>
                </div>
            )}
        </div>
    );
}
