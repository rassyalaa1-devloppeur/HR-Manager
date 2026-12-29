import React, { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts(current => current.filter(toast => toast.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'success', duration = 4000) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setToasts(current => [...current, { id, message, type }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, [removeToast]);

    const iconMap = {
        success: 'bi-check-circle-fill text-success',
        danger: 'bi-exclamation-circle-fill text-danger',
        warning: 'bi-exclamation-triangle-fill text-warning',
        info: 'bi-info-circle-fill text-primary'
    };

    return (
        <ToastContext.Provider value={{ showToast, removeToast }}>
            {children}
            <div className="hr-toast-container" aria-live="polite" aria-atomic="true">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`hr-toast hr-toast-${toast.type}`}
                        role="status"
                    >
                        <i className={`bi ${iconMap[toast.type] || iconMap.info} fs-5 mt-1`}></i>
                        <div className="flex-grow-1 small fw-medium text-dark">
                            {toast.message}
                        </div>
                        <button
                            type="button"
                            className="btn-close btn-close-sm ms-1"
                            aria-label="Fermer la notification"
                            onClick={() => removeToast(toast.id)}
                        ></button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        return {
            showToast: () => {},
            removeToast: () => {}
        };
    }
    return context;
}
