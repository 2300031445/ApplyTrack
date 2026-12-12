import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';
import { authService } from './services/authService.js';
import { applicationService } from './services/applicationService.js';
import { dashboardService } from './services/dashboardService.js';
import { interviewService } from './services/interviewService.js';

const user = { id: 'person', name: 'Taylor Green', email: 'taylor@example.test', createdAt: '2026-06-02T00:00:00Z' };
const application = { _id: 'app-1', company: 'Cedar Labs', role: 'Frontend Intern', applicationDate: '2026-06-01', status: 'Applied' };
const noSession = { response: { status: 401 } };
const emptyStats = {
  metrics: { total: 0, inProgress: 0, upcoming: 0, offers: 0, rejected: 0, assessment: 0 },
  status: [], activity: [], recentApplications: [], upcomingInterviews: []
};
const list = items => ({ items, page: 1, limit: 10, total: items.length, totalPages: items.length ? 1 : 0 });

function open(path) {
  const actor = userEvent.setup();
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
  return actor;
}

async function typeAuth(actor, password = 'safe-password') {
  await actor.type(screen.getByLabelText(/^Email/), user.email);
  await actor.type(screen.getByLabelText(/^Password/), password);
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(authService, 'me').mockResolvedValue(user);
  vi.spyOn(authService, 'logout').mockResolvedValue(null);
  vi.spyOn(dashboardService, 'stats').mockResolvedValue(emptyStats);
  vi.spyOn(applicationService, 'list').mockResolvedValue(list([]));
  vi.spyOn(applicationService, 'get').mockResolvedValue(application);
  vi.spyOn(interviewService, 'list').mockResolvedValue([]);
});

describe('authentication', () => {
  it('protects routes, signs in, returns to the requested page and logs out', async () => {
    vi.mocked(authService.me).mockRejectedValue(noSession);
    const login = vi.spyOn(authService, 'login').mockResolvedValue(user);
    const actor = open('/settings');
    expect(await screen.findByRole('heading', { name: 'Sign in to ApplyTrack' })).toBeVisible();
    await typeAuth(actor);
    await actor.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeVisible();
    expect(screen.getByText(user.email)).toBeVisible();
    expect(login).toHaveBeenCalledWith({ email: user.email, password: 'safe-password' });
    await actor.click(within(screen.getByRole('navigation').parentElement).getByRole('button', { name: 'Logout' }));
    expect(await screen.findByRole('heading', { name: 'Sign in to ApplyTrack' })).toBeVisible();
  });

  it('validates confirmation, toggles password visibility and registers', async () => {
    vi.mocked(authService.me).mockRejectedValue(noSession);
    const register = vi.spyOn(authService, 'register').mockResolvedValue(user);
    const actor = open('/register');
    await actor.type(await screen.findByLabelText(/^Full name/), user.name);
    await typeAuth(actor);
    await actor.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText(/^Password/)).toHaveAttribute('type', 'text');
    await actor.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByText('Passwords must match')).toBeVisible();
    expect(register).not.toHaveBeenCalled();
    await actor.type(screen.getByLabelText(/^Confirm password/), 'safe-password');
    await actor.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' }, { timeout: 5000 })).toBeVisible();
    expect(register).toHaveBeenCalledWith(expect.objectContaining({ name: user.name, passwordConfirmation: 'safe-password' }));
  }, 12000);

  it('shows an expiry message and routes to sign-in when a session expires', async () => {
    open('/settings');
    await screen.findByRole('heading', { name: 'Settings' });
    fireEvent(window, new Event('applytrack:expired'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Your session expired');
  });
});

describe('application workflows', () => {
  it('validates and saves a new application and opens its details', async () => {
    const save = vi.spyOn(applicationService, 'save').mockResolvedValue(application);
    const actor = open('/applications/new');
    await screen.findByRole('heading', { name: 'Add application' });
    await actor.click(screen.getByRole('button', { name: 'Save application' }));
    expect(screen.getByText('Enter a company')).toBeVisible();
    expect(save).not.toHaveBeenCalled();
    await actor.type(screen.getByLabelText(/^Company/), application.company);
    await actor.type(screen.getByLabelText(/^Job role/), application.role);
    await actor.click(screen.getByRole('button', { name: 'Save application' }));
    expect(await screen.findByRole('heading', { name: application.company })).toBeVisible();
    expect(save).toHaveBeenCalledWith(undefined, expect.objectContaining({ role: application.role, status: 'Applied' }));
  });

  it('edits an application and submits status changes independently', async () => {
    const save = vi.spyOn(applicationService, 'save').mockResolvedValue(application);
    const setStatus = vi.spyOn(applicationService, 'status').mockResolvedValue({ ...application, status: 'Interview' });
    const actor = open('/applications/app-1/edit');
    const role = await screen.findByLabelText(/^Job role/);
    expect(role).toHaveValue(application.role);
    await actor.clear(role);
    await actor.type(role, 'Software Intern');
    await actor.click(screen.getByRole('button', { name: 'Save application' }));
    await actor.selectOptions(await screen.findByLabelText('Current status'), 'Interview');
    expect(save).toHaveBeenCalledWith(application._id, expect.objectContaining({ role: 'Software Intern' }));
    expect(setStatus).toHaveBeenCalledWith(application._id, 'Interview');
  });

  it('passes search and filters to the API, clears them, and confirms deletion', async () => {
    vi.mocked(applicationService.list).mockResolvedValue(list([application]));
    const remove = vi.spyOn(applicationService, 'remove').mockResolvedValue(null);
    const actor = open('/applications');
    const results = await screen.findByRole('table');
    await actor.type(screen.getByRole('searchbox'), 'Cedar');
    await actor.selectOptions(screen.getByLabelText('Status'), 'Applied');
    await waitFor(() => expect(applicationService.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'Cedar', status: 'Applied', page: 1 }), expect.any(AbortSignal)));
    await actor.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(applicationService.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: undefined, status: undefined }), expect.any(AbortSignal)));
    expect(results).toBeDefined();
    await actor.click(within(await screen.findByRole('table')).getByRole('button', { name: 'Delete Cedar Labs' }));
    const modal = screen.getByRole('dialog');
    expect(remove).not.toHaveBeenCalled();
    await actor.click(within(modal).getByRole('button', { name: 'Delete' }));
    expect(remove).toHaveBeenCalledWith(application._id);
  });

  it('shows loading, an API error, and an empty result after retry', async () => {
    let reject;
    vi.mocked(applicationService.list).mockImplementationOnce(() => new Promise((resolve, fail) => { reject = fail; }));
    const actor = open('/applications');
    await screen.findByRole('heading', { name: 'My Applications' });
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    reject({ response: { data: { message: 'Service is unavailable' } } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Service is unavailable');
    await actor.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No applications yet')).toBeVisible();
  });
});

describe('interview workflows', () => {
  const interview = {
    _id: 'interview-1', applicationId: application, round: 'Technical screen',
    interviewType: 'Technical', scheduledAt: '2020-01-01T14:30:00.000Z'
  };

  it('schedules an interview from its application and validates required fields', async () => {
    const save = vi.spyOn(interviewService, 'save').mockResolvedValue(interview);
    const actor = open('/applications/app-1');
    await actor.click(await screen.findByRole('button', { name: 'Schedule interview' }));
    const modal = screen.getByRole('dialog');
    await actor.click(within(modal).getByRole('button', { name: 'Schedule interview' }));
    expect(within(modal).getByText('Enter an interview round')).toBeVisible();
    await actor.type(within(modal).getByLabelText(/^Round/), interview.round);
    await actor.selectOptions(within(modal).getByLabelText(/^Interview type/), 'Technical');
    fireEvent.change(within(modal).getByLabelText(/^Local date and time/), { target: { value: '2026-12-12T14:30' } });
    await actor.click(within(modal).getByRole('button', { name: 'Schedule interview' }));
    expect(save).toHaveBeenCalledWith(undefined, expect.objectContaining({
      applicationId: application._id, scheduledAt: new Date('2026-12-12T14:30').toISOString()
    }));
  });

  it('switches time filters, edits, marks an interview complete, and deletes it', async () => {
    vi.mocked(interviewService.list).mockImplementation(({ when }) => Promise.resolve(when === 'past' ? [interview] : []));
    const save = vi.spyOn(interviewService, 'save').mockResolvedValue(interview);
    const complete = vi.spyOn(interviewService, 'complete').mockResolvedValue(interview);
    const remove = vi.spyOn(interviewService, 'remove').mockResolvedValue(null);
    const actor = open('/interviews');
    expect(await screen.findByText('No upcoming interviews')).toBeVisible();
    await actor.click(screen.getByRole('button', { name: 'Past' }));
    await actor.click(await screen.findByRole('button', { name: 'Edit Technical screen' }));
    const modal = screen.getByRole('dialog');
    await actor.type(within(modal).getByLabelText('Preparation notes'), 'Review projects');
    await actor.click(within(modal).getByRole('button', { name: 'Save interview' }));
    expect(save).toHaveBeenCalledWith(interview._id, expect.objectContaining({ notes: 'Review projects' }));
    await actor.click(await screen.findByRole('button', { name: 'Mark complete' }));
    expect(complete).toHaveBeenCalledWith(interview._id);
    await actor.click(await screen.findByRole('button', { name: 'Delete Technical screen' }));
    await actor.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    expect(remove).toHaveBeenCalledWith(interview._id);
  });
});
