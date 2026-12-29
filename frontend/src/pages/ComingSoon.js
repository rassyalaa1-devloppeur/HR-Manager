import React from 'react';
import { useLocation } from 'react-router-dom';

function ComingSoon() {
    const location = useLocation();

    const names = {
        '/admin/employees': 'Gestion des employés',
        '/admin/departments': 'Gestion des départements',
        '/admin/contracts': 'Gestion des contrats',
        '/admin/salaries': 'Historique des salaires',
        '/admin/documents': 'Gestion des documents'
    };

    return (
        <div className="card border-0 shadow-sm p-5 text-center">
            <i className="bi bi-tools display-3 text-primary mb-3"></i>
            <h3>{names[location.pathname]}</h3>
            <p className="text-muted mb-0">
                Module en cours de développement.
            </p>
        </div>
    );
}

export default ComingSoon;
