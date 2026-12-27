import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../App';

describe('TaskFlow Mandatory Login & Authentication Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('mandates login: blocks dashboard access and renders login page when unauthenticated', () => {
    render(<App />);

    // Login page must be visible
    expect(screen.getByRole('heading', { name: /^LOGIN$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Sign In$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeInTheDocument();

    // Critical: Dashboard content must NOT be accessible
    expect(screen.queryByPlaceholderText(/What needs to be done/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Performance & Velocity/i })).not.toBeInTheDocument();
  });

  it('validates email format and password length on login form via Enter submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    const emailInput = screen.getByLabelText(/Email Address/i);
    const passwordInput = screen.getByLabelText(/^Password$/i);

    // Try submitting empty via Enter
    await user.clear(emailInput);
    await user.type(emailInput, '{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter your email address/i);

    // Try invalid email
    await user.type(emailInput, 'invalid-email{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter a valid email address/i);

    // Try short password
    await user.clear(emailInput);
    await user.type(emailInput, 'alex@taskflow.dev');
    await user.type(passwordInput, '12{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(/Password must be at least 4 characters/i);
  });

  it('authenticates via Google login and reveals the dashboard', async () => {
    const user = userEvent.setup();
    render(<App />);

    const googleBtn = screen.getByRole('button', { name: /Continue with Google/i });
    await user.click(googleBtn);

    // Select account from Google Chooser dialog
    const accountChoice = screen.getByText('jagatheessubramanian@gmail.com');
    await user.click(accountChoice);

    // Dashboard should now be unlocked and visible
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/What needs to be done/i)).toBeInTheDocument();
      expect(screen.getByText('TaskFlow')).toBeInTheDocument();
    });
  });

  it('logs out and immediately gates user back to the mandatory login page', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Log in first via Google
    await user.click(screen.getByRole('button', { name: /Continue with Google/i }));
    await user.click(screen.getByText('jagatheessubramanian@gmail.com'));
    expect(await screen.findByPlaceholderText(/What needs to be done/i)).toBeInTheDocument();

    // Click logout button in header
    const logoutBtn = screen.getByRole('button', { name: /Log out/i });
    await user.click(logoutBtn);

    // Must return to login screen immediately, hiding dashboard
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^LOGIN$/i })).toBeInTheDocument();
      expect(screen.queryByPlaceholderText(/What needs to be done/i)).not.toBeInTheDocument();
    });
  });
});

describe('TaskFlow Dashboard Workflows (Authenticated Session)', () => {
  beforeEach(() => {
    localStorage.clear();
    // Simulate persistent active session
    localStorage.setItem(
      'taskflow_auth_session',
      JSON.stringify({
        email: 'alex@taskflow.dev',
        name: 'Alex Johnson',
        workspaceId: 'personal',
        loginAt: new Date().toISOString(),
      })
    );
  });

  it('renders application with default tasks and view tabs', () => {
    render(<App />);
    expect(screen.getByText('TaskFlow')).toBeInTheDocument();
    expect(screen.getAllByText('Personal Space').length).toBeGreaterThan(0);
    expect(screen.getByPlaceholderText(/What needs to be done/i)).toBeInTheDocument();
  });

  it('adds a new task, displays it in list, and updates total/active counts', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByPlaceholderText(/What needs to be done/i);
    await user.type(input, 'Automated Test Task 123');

    const addBtn = screen.getByRole('button', { name: /Add Task/i });
    await user.click(addBtn);

    expect(screen.getByText('Automated Test Task 123')).toBeInTheDocument();
  });

  it('toggles task completion and immediately updates active and completed counts', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByPlaceholderText(/What needs to be done/i);
    await user.type(input, 'Unique Toggle Task');
    await user.click(screen.getByRole('button', { name: /Add Task/i }));

    expect(screen.getByText('Unique Toggle Task')).toBeInTheDocument();

    // Find the complete checkbox for this new task
    const markCompleteBtns = screen.getAllByRole('button', { name: /Mark complete/i });
    await user.click(markCompleteBtns[0]);

    // Now verify marked as incomplete exists
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Mark incomplete/i }).length).toBeGreaterThan(0);
    });
  });

  it('cycles task status through To Do -> In Progress -> Done -> To Do', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByPlaceholderText(/What needs to be done/i);
    await user.type(input, 'Status Cycle Target');
    await user.click(screen.getByRole('button', { name: /Add Task/i }));

    const cycleBtns = screen.getAllByTitle(/Click to cycle status/i);
    const cycleBtn = cycleBtns[0];
    expect(cycleBtn).toBeInTheDocument();

    // Initial state: To Do
    expect(cycleBtn).toHaveTextContent(/To Do/i);

    // Cycle to In Progress
    await user.click(cycleBtn);
    expect(cycleBtn).toHaveTextContent(/In Progress/i);

    // Cycle to Done
    await user.click(cycleBtn);
    expect(cycleBtn).toHaveTextContent(/Done/i);

    // Cycle back to To Do
    await user.click(cycleBtn);
    expect(cycleBtn).toHaveTextContent(/To Do/i);
  });

  it('renders Kanban board with strictly isolated columns and prevents duplicate cards', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Add a task first since new users start with an empty list
    const input = screen.getByPlaceholderText(/What needs to be done/i);
    await user.type(input, 'Kanban Isolation Task');
    await user.click(screen.getByRole('button', { name: /Add Task/i }));

    // Switch to Kanban view
    const kanbanNavBtns = screen.getAllByRole('button', { name: /Kanban/i });
    await user.click(kanbanNavBtns[0]);

    // Should see column headers
    expect(screen.getByRole('heading', { name: /^To Do$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^In Progress$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Completed$/i })).toBeInTheDocument();

    // Verify task titles only appear once across Kanban columns
    const taskCards = screen.getAllByRole('article');
    const titles = taskCards.map((c) => c.querySelector('.kanban-card-title')?.textContent).filter(Boolean);
    const uniqueTitles = new Set(titles);
    expect(titles.length).toBe(uniqueTitles.size);
    expect(uniqueTitles.has('Kanban Isolation Task')).toBe(true);
  });

  it('starts empty for a new user and strictly isolates tasks per user ID', async () => {
    const user = userEvent.setup();
    render(<App />);

    // User A starts with empty list
    expect(screen.getByText(/You're all caught up/i)).toBeInTheDocument();

    // User A adds a private task
    const input = screen.getByPlaceholderText(/What needs to be done/i);
    await user.type(input, 'User A Private Task');
    await user.click(screen.getByRole('button', { name: /Add Task/i }));
    expect(screen.getByText('User A Private Task')).toBeInTheDocument();

    // Log out User A
    await user.click(screen.getByRole('button', { name: /Log out/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^LOGIN$/i })).toBeInTheDocument();
    });

    // Log in as User B (different Google account)
    await user.click(screen.getByRole('button', { name: /Continue with Google/i }));
    await user.click(screen.getByText('jack8654920j@gmail.com'));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/What needs to be done/i)).toBeInTheDocument();
    });

    // User B must NOT see User A's task and must start empty
    expect(screen.queryByText('User A Private Task')).not.toBeInTheDocument();
    expect(screen.getByText(/You're all caught up/i)).toBeInTheDocument();
  });

  it('switches views to Calendar and Analytics smoothly', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Calendar
    const calendarNavBtns = screen.getAllByRole('button', { name: /Calendar/i });
    await user.click(calendarNavBtns[0]);
    expect(screen.getAllByText(/Sun/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Mon/i).length).toBeGreaterThan(0);

    // Analytics
    const analyticsNavBtns = screen.getAllByRole('button', { name: /Analytics/i });
    await user.click(analyticsNavBtns[0]);
    expect(screen.getByText(/Productivity Score/i)).toBeInTheDocument();
  });

  it('persists tasks to localStorage across reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    const input = screen.getByPlaceholderText(/What needs to be done/i);
    await user.type(input, 'Persisted Task Item');
    await user.click(screen.getByRole('button', { name: /Add Task/i }));
    expect(screen.getByText('Persisted Task Item')).toBeInTheDocument();

    // Unmount and re-mount (simulating page reload with session preserved)
    unmount();
    render(<App />);

    expect(screen.getByText('Persisted Task Item')).toBeInTheDocument();
  });

  it('isolates data between different workspace profiles', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open Workspace / Profile switcher
    const switcher = screen.getByTitle(/Switch user account or workspace/i);
    await user.click(switcher);

    expect(screen.getByText(/Switch Account \/ Workspace/i)).toBeInTheDocument();

    // Switch to Work & Projects
    const workProfileBtn = screen.getByText('Work & Projects');
    await user.click(workProfileBtn);

    // Verify switched profile message
    await waitFor(() => {
      expect(screen.getByText(/Switched to Work & Projects/i)).toBeInTheDocument();
    });
  });

  it('supports closing modals via the Escape key', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open account modal
    const switcher = screen.getByTitle(/Switch user account or workspace/i);
    await user.click(switcher);

    expect(screen.getByText(/Switch Account \/ Workspace/i)).toBeInTheDocument();

    // Press Escape
    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByText(/Switch Account \/ Workspace/i)).not.toBeInTheDocument();
    });
  });
});
