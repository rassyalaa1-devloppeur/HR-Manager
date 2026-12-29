import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import EmployeeList from './EmployeeList';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        delete: jest.fn(),
        patch: jest.fn()
    }
}));

const employee = {
    id: 7,
    nom: 'Martin',
    prenom: 'Camille',
    typePoste: 'Comptable',
    salaire: 6500,
    dateEmbauche: '2024-01-10',
    dernierDiplome: 'Master',
    archive: false,
    department: { id: 3, nomService: 'Finance', lieu: 'Rabat' },
    anciennete: { annees: 2, mois: 11 }
};

beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockImplementation(path => {
        if (path === '/department') {
            return Promise.resolve({ data: [{ id: 3, nomService: 'Finance', lieu: 'Rabat' }] });
        }

        return Promise.resolve({ data: [employee] });
    });
    api.post.mockResolvedValue({ data: { message: 'Employee ajouté avec succès' } });
    api.put.mockResolvedValue({ data: { message: 'Employee modifié avec succès' } });
    api.delete.mockResolvedValue({ data: { message: 'Employee archivé avec succès' } });
});

test('opens the add form and creates an employee through the API', async () => {
    render(<EmployeeList />);

    fireEvent.click(screen.getByRole('button', { name: /Ajouter un employé/i }));
    await screen.findByRole('option', { name: /Finance/i });

    fireEvent.change(screen.getByLabelText('Prénom'), { target: { value: 'Lea' } });
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Bernard' } });
    fireEvent.change(screen.getByLabelText('Type de poste'), { target: { value: 'RH' } });
    fireEvent.change(screen.getByLabelText('Salaire (DH)'), { target: { value: '7200' } });
    fireEvent.change(screen.getByLabelText("Date d'embauche"), { target: { value: '2026-01-15' } });
    fireEvent.change(screen.getByLabelText('Dernier diplôme'), { target: { value: 'Licence' } });
    fireEvent.change(screen.getByLabelText('Département'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: "Enregistrer l'employé" }));

    await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/employee', {
            nom: 'Bernard',
            prenom: 'Lea',
            typePoste: 'RH',
            salaire: 7200,
            dateEmbauche: '2026-01-15',
            dernierDiplome: 'Licence',
            departmentId: 3
        });
    });
});

test('deactivates an employee using the archive endpoint after confirmation', async () => {
    render(<EmployeeList />);

    fireEvent.click(await screen.findByRole('button', { name: 'Désactiver Camille Martin' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Archiver' }));

    await waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/employee/7');
    });
});
