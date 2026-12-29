import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import api from '../../services/api';
import DocumentList from './DocumentList';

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
        if (path === '/document') {
            return Promise.resolve({
                data: [{
                    id: 4,
                    nomFichier: 'diplome-camille.pdf',
                    cheminFichier: 'uploads/documents/abc.pdf',
                    url: '/uploads/documents/abc.pdf',
                    typeDocument: 'Diplome',
                    dateAjout: '2026-01-10',
                    employee: { id: 7, prenom: 'Camille', nom: 'Martin' }
                }]
            });
        }
        return Promise.resolve({
            data: [{ id: 7, prenom: 'Camille', nom: 'Martin', archive: false }]
        });
    });
    api.post.mockResolvedValue({ data: {} });
    api.delete.mockResolvedValue({ data: {} });
});

test('uploads a PDF document with exact FormData field names', async () => {
    render(<DocumentList />);

    expect(await screen.findByText('diplome-camille.pdf')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ajouter un PDF/i }));
    fireEvent.change(screen.getByLabelText('Employé associé'), {
        target: { value: '7' }
    });
    fireEvent.change(screen.getByLabelText('Type de document'), {
        target: { value: 'Contrat' }
    });

    const pdfFile = new File(['%PDF-1.4'], 'contrat.pdf', { type: 'application/pdf' });
    fireEvent.change(screen.getByLabelText('Fichier PDF'), {
        target: { files: [pdfFile] }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importer le PDF' }));

    await waitFor(() => {
        expect(api.post).toHaveBeenCalledTimes(1);
    });

    const [url, payload] = api.post.mock.calls[0];
    expect(url).toBe('/document');
    expect(payload instanceof FormData).toBe(true);
    expect(payload.get('fichier')).toBe(pdfFile);
    expect(payload.get('typeDocument')).toBe('Contrat');
    expect(payload.get('employeeId')).toBe('7');
});
