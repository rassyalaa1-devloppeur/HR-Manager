import React from 'react';

function AdminModal({
    title,
    onClose,
    onSubmit,
    saving,
    error,
    children,
    size = '',
    submitLabel = 'Enregistrer',
    hideFooter = false
}) {
    return (
        <>
            <div className="modal-backdrop fade show"></div>
            <div
                className="modal fade show d-block"
                role="dialog"
                aria-modal="true"
                aria-labelledby="adminModalTitle"
                onMouseDown={event => {
                    if (event.target === event.currentTarget && !saving) onClose();
                }}
            >
                <div className={`modal-dialog modal-dialog-centered ${size}`}>
                    <div className="modal-content hr-modal-content">
                        {onSubmit ? (
                            <form onSubmit={onSubmit}>
                                <div className="modal-header hr-modal-header">
                                    <h5 className="modal-title fw-bold mb-0" id="adminModalTitle" style={{ color: 'var(--hr-navy)' }}>
                                        {title}
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        aria-label="Fermer"
                                        onClick={onClose}
                                        disabled={saving}
                                    ></button>
                                </div>
                                <div className="modal-body p-4">
                                    {error && (
                                        <div className="alert alert-danger border-0 py-2 px-3 small" role="alert">
                                            <i className="bi bi-exclamation-circle me-2"></i>
                                            {error}
                                        </div>
                                    )}
                                    {children}
                                </div>
                                {!hideFooter && (
                                    <div className="modal-footer border-top bg-light px-4 py-3">
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={onClose}
                                            disabled={saving}
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-hr-primary"
                                            disabled={saving}
                                        >
                                            {saving ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                                                    Enregistrement...
                                                </>
                                            ) : submitLabel}
                                        </button>
                                    </div>
                                )}
                            </form>
                        ) : (
                            <>
                                <div className="modal-header hr-modal-header">
                                    <h5 className="modal-title fw-bold mb-0" id="adminModalTitle" style={{ color: 'var(--hr-navy)' }}>
                                        {title}
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        aria-label="Fermer"
                                        onClick={onClose}
                                    ></button>
                                </div>
                                <div className="modal-body p-4">{children}</div>
                                <div className="modal-footer border-top bg-light px-4 py-3">
                                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                                        Fermer
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default AdminModal;
