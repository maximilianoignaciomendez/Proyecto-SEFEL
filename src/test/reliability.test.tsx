// Pruebas de confiabilidad: CP-R01 y CP-R02
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, fillContact, submitContact, n8nCalls, CONTACT_DATA_F01, WEBHOOK_URL } from './helpers';
import { fakeDb } from './fakeSupabase';

vi.mock('../lib/supabase', async () => (await import('./fakeSupabase')).supabaseMock);

describe('Pruebas de confiabilidad', () => {
  it('CP-R01 sigue disponible y avisa al usuario si Supabase no responde', async () => {
    fakeDb.failNext('projects', 'select', 'Failed to fetch');
    renderApp('/proyectos');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('No se pudieron cargar los proyectos');
    expect(screen.getByText('Obras que respaldan nuestra experiencia.')).toBeInTheDocument();
    expect(screen.queryByText('Ver proyecto')).not.toBeInTheDocument();
  });

  it('CP-R02 confirma la solicitud aunque N8N esté caído', async () => {
    vi.stubEnv('VITE_N8N_WEBHOOK_URL', WEBHOOK_URL);
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);

    const user = userEvent.setup();
    renderApp('/contacto');
    await fillContact(user, CONTACT_DATA_F01);
    await submitContact(user);

    expect(await screen.findByText('Solicitud enviada')).toBeInTheDocument();
    expect(screen.queryByText(/No pudimos enviar/)).not.toBeInTheDocument();
    expect(fakeDb.tables.leads).toHaveLength(1);
    const calls = n8nCalls(fetchMock);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(WEBHOOK_URL);
  });
});
