import React from 'react';
import { render, screen } from '@testing-library/react';
import Login from './pages/Login';

jest.mock('react-router-dom', () => ({
  __esModule: true,
  useNavigate: () => jest.fn(),
  Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>
}));

test('renders HR Manager login page', () => {
  render(<Login />);
  expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Se connecter/i })).toBeInTheDocument();
});
