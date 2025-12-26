import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';

// Mock Auth Context to simulate logged in state
vi.mock('./context/AuthContext', async () => {
    const actual = await vi.importActual('./context/AuthContext');
    return {
        ...(actual as any),
        useAuth: () => ({
            isAuthenticated: true,
            user: { id: 'test', name: 'Test User' },
            login: vi.fn(),
            logout: vi.fn(),
        }),
        AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
    };
});

// Mock API
vi.mock('./api', () => ({
    fetchUsers: vi.fn().mockResolvedValue([
        { id: 'u1', username: 'alice', isOnline: true },
        { id: 'u2', username: 'bob', isOnline: false }
    ]),
    default: {
        get: vi.fn(),
        post: vi.fn()
    }
}));

describe('App Component', () => {
    it('renders the workspace switcher', () => {
        render(<App />);
        // Expect at least one workspace image or button
        const workspaceButtons = screen.getAllByRole('button');
        expect(workspaceButtons.length).toBeGreaterThan(0);
    });

    it('renders the sidebar with channels', () => {
        render(<App />);
        expect(screen.getByText('Channels')).toBeInTheDocument();
        expect(screen.getAllByText('general').length).toBeGreaterThan(0);
    });

    it('renders the chat area', () => {
        render(<App />);
        // Should show the default channel header (might match sidebar too, so we check existence)
        expect(screen.getAllByText('general').length).toBeGreaterThan(0);
        // Should show input placeholder
        expect(screen.getByPlaceholderText('Message #general')).toBeInTheDocument();
    });

    it('switches channels when clicked', () => {
        render(<App />);
        const randomChannel = screen.getByText('random');
        fireEvent.click(randomChannel);

        // Check for placeholder update
        expect(screen.getByPlaceholderText('Message #random')).toBeInTheDocument();
    });
});
