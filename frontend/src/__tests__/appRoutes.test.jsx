import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import App from '../App';
import * as api from '../services/api';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getAllProjects: vi.fn(),
    submitInquiry: vi.fn(),
  };
});

function renderApp(initialRoute = '/') {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <App />
        </MemoryRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

describe('App Public Route Rendering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.getAllProjects.mockResolvedValue({
      count: 1,
      data: [
        {
          _id: 'proj-1',
          name: 'Concept Courtyard Home',
          location: 'Navi Mumbai',
          category: 'Residential',
          status: 'Upcoming',
          coverImage: 'https://example.com/cover.jpg',
          images: [],
        },
      ],
    });
  });

  it('renders the home route with hero actions and mocked project data', async () => {
    renderApp('/');

    expect(screen.getByRole('link', { name: /Explore Our Work/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get a Quote/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(api.getAllProjects).toHaveBeenCalled();
    });
  });

  it('renders the projects page filters and project cards after fetch', async () => {
    renderApp('/projects');

    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Residential' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Commercial' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Concept Courtyard Home')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('renders contact page and toggles FAQ accordion', async () => {
    const user = userEvent.setup();
    renderApp('/contact');

    expect(screen.getByLabelText(/Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();

    const faqHeader = screen.getByText('What types of projects do you handle?');
    await user.click(faqHeader);
    expect(
      screen.getByText(/specialize in high-end residential and commercial projects/i)
    ).toBeInTheDocument();
  });
});
