import React from 'react';

function ConfirmModal({
    title = 'Confirmation',
    message,
    confirmLabel = 'Confirmer',
    confirmVariant = 'danger',
    loading = false,
    onCancel,
    onConfirm
}) {
    return (
        <>
            <div className="modal-backdrop fade show"></div>
            <div
                className="modal fade show d-block"
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirmModalTitle"
                onMouseDown={event => {
                    if (event.target === event.currentTarget && !loading) onCancel();
                }}
            >
                <div className="modal-dialog modal-dialog-centered modal-sm">
                    <div className="modal-content hr-modal-content">
                        <div className="modal-body text-center p-4">
                            <div
                                className={`mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle ${
                                    confirmVariant === 'danger'
                                        ? 'hr-badge-soft-danger'
                                        : 'hr-badge-soft-success'
                                }`}
                                style={{ width: '56px', height: '56px', fontSize: '1.5rem' }}
                            >
                                <i className={`bi ${confirmVariant === 'danger' ? 'bi-exclamation-triangle' : 'bi-check-circle'}`}></i>
                            </div>
                            <h5 className="fw-bold mb-2" id="confirmModalTitle">{title}</h5>
                            <p className="text-muted small mb-4">{message}</p>
                            <div className="d-flex gap-2 justify-content-center">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary px-3"
                                    onClick={onCancel}
                                    disabled={loading}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-${confirmVariant} px-3`}
                                    onClick={onConfirm}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                                            Traitement...
                                        </>
                                    ) : confirmLabel}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ConfirmModal;
