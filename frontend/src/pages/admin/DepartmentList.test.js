import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import DepartmentList from './DepartmentList';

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
        if (path === '/department') {
            return Promise.resolve({
                data: [{ id: 2, nomService: 'Finance', lieu: 'Rabat' }]
            });
        }

        return Promise.resolve({
            data: [{ id: 5, department: { id: 2 } }]
        });
    });
    api.post.mockResolvedValue({ data: {} });
    api.put.mockResolvedValue({ data: {} });
    api.delete.mockResolvedValue({ data: {} });
});

test('creates, edits, and deletes departments using the existing API routes', async () => {
    render(<DepartmentList />);

    expect(await screen.findByText('Finance')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ajouter un département/i }));
    fireEvent.change(screen.getByLabelText('Nom du département'), {
        target: { value: 'Ressources humaines' }
    });
    fireEvent.change(screen.getByLabelText('Lieu'), {
        target: { value: 'Casablanca' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/department', {
            nomService: 'Ressources humaines',
            lieu: 'Casablanca'
        });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Modifier Finance' }));
    fireEvent.change(screen.getByLabelText('Nom du département'), {
        target: { value: 'Finance et comptabilité' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => {
        expect(api.put).toHaveBeenCalledWith('/department/2', {
            nomService: 'Finance et comptabilité',
            lieu: 'Rabat'
        });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer Finance' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Supprimer' }));

    await waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/department/2');
    });
});
