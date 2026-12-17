import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import ThemeToggleButton from '../components/ThemeToggleButton';
import ProtectedRoute from '../components/ProtectedRoute';

describe('ThemeProvider & ThemeToggleButton', () => {
  it('defaults to light theme, toggles dark mode, and persists preference', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeToggleButton />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('light');

    await user.click(screen.getByRole('button', { name: /toggle theme/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
  });
});

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users away from protected routes', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <Routes>
            <Route path="/" element={<div>Public Home</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/admin/dashboard" element={<div>Admin Secret View</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Public Home')).toBeInTheDocument();
    expect(screen.queryByText('Admin Secret View')).not.toBeInTheDocument();
  });

  it('renders protected content when a token exists', () => {
    localStorage.setItem('token', 'mock-jwt-token');

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <Routes>
            <Route path="/" element={<div>Public Home</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/admin/dashboard" element={<div>Admin Secret View</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Admin Secret View')).toBeInTheDocument();
  });
});
