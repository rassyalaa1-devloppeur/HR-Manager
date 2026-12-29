import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import ContractList from './ContractList';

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
        if (path === '/contract') {
            return Promise.resolve({
                data: [{
                    id: 8,
                    typeContrat: 'CDI',
                    dateDebut: '2025-01-01',
                    dateFin: null,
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

test('creates, edits, and deletes contracts with an associated employee', async () => {
    render(<ContractList />);

    expect(await screen.findByText('Camille Martin')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ajouter un contrat/i }));
    fireEvent.change(screen.getByLabelText('Employé'), {
        target: { value: '7' }
    });
    fireEvent.change(screen.getByLabelText('Type de contrat'), {
        target: { value: 'CDD' }
    });
    fireEvent.change(screen.getByLabelText('Date de début'), {
        target: { value: '2026-02-01' }
    });
    fireEvent.change(screen.getByLabelText(/Date de fin/i), {
        target: { value: '2026-12-31' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/contract', {
            typeContrat: 'CDD',
            dateDebut: '2026-02-01',
            dateFin: '2026-12-31',
            employeeId: 7
        });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Modifier le contrat 8' }));
    fireEvent.change(screen.getByLabelText('Type de contrat'), {
        target: { value: 'CDI' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
        expect(api.put).toHaveBeenCalledWith('/contract/8', {
            typeContrat: 'CDI',
            dateDebut: '2025-01-01',
            dateFin: null,
            employeeId: 7
        });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer le contrat 8' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Supprimer' }));

    await waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/contract/8');
    });
});
