import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from './Home';

jest.mock('react-router-dom', () => ({
    __esModule: true,
    Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>
}));

test('renders HR Manager landing page with sidebar, 6 services, and login link', () => {
    render(<Home />);

    // Hero title & description
    expect(screen.getByRole('heading', { name: /Gérez vos ressources humaines simplement/i })).toBeInTheDocument();
    expect(screen.getByText(/Une solution complète pour simplifier et optimiser la gestion de vos ressources humaines/i)).toBeInTheDocument();

    // 6 Service cards
    expect(screen.getByRole('heading', { name: 'Gestion des employés' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gestion des départements' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gestion des contrats' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gestion des salaires' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gestion des documents' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Statistiques et tableaux de bord RH' })).toBeInTheDocument();

    // Login button points to /login
    const loginLinks = screen.getAllByRole('link', { name: /Connexion/i });
    expect(loginLinks.length).toBeGreaterThanOrEqual(1);
    expect(loginLinks[0]).toHaveAttribute('href', '/login');
});
