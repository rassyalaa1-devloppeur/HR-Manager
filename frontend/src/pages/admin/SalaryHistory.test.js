import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import SalaryHistory from './SalaryHistory';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        delete: jest.fn()
    }
}));

beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockImplementation(path => {
        if (path === '/salary-history') {
            return Promise.resolve({
                data: [{
                    id: 11,
                    ancienSalaire: 5000,
                    nouveauSalaire: 6000,
                    dateModificatio: '2025-06-01',
                    employee: { id: 7, prenom: 'Camille', nom: 'Martin' }
                }]
            });
        }

        return Promise.resolve({
            data: [{ id: 7, prenom: 'Camille', nom: 'Martin', archive: false }]
        });
    });
    api.post.mockResolvedValue({ data: {} });
    api.put.mockResolvedValue({ data: {} });
    api.delete.mockResolvedValue({ data: {} });
});

test('creates, edits, and deletes salary history with exact dateModificatio field', async () => {
    render(<SalaryHistory />);

    expect(await screen.findByText('Camille Martin')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ajouter une modification/i }));
    fireEvent.change(screen.getByLabelText('Employé'), {
        target: { value: '7' }
    });
    fireEvent.change(screen.getByLabelText('Ancien salaire (DH)'), {
        target: { value: '6000' }
    });
    fireEvent.change(screen.getByLabelText('Nouveau salaire (DH)'), {
        target: { value: '7000' }
    });
    fireEvent.change(screen.getByLabelText('Date de modification'), {
        target: { value: '2026-03-01' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/salary-history', {
            ancienSalaire: 6000,
            nouveauSalaire: 7000,
            dateModificatio: '2026-03-01',
            employeeId: 7
        });
    });

    fireEvent.click(screen.getByRole('button', {
        name: "Modifier l'historique de salaire 11"
    }));
    fireEvent.change(screen.getByLabelText('Nouveau salaire (DH)'), {
        target: { value: '7500' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
        expect(api.put).toHaveBeenCalledWith('/salary-history/11', {
            ancienSalaire: 5000,
            nouveauSalaire: 7500,
            dateModificatio: '2025-06-01',
            employeeId: 7
        });
    });

    fireEvent.click(screen.getByRole('button', {
        name: "Supprimer l'historique de salaire 11"
    }));
    fireEvent.click(await screen.findByRole('button', { name: 'Supprimer' }));

    await waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/salary-history/11');
    });
});
