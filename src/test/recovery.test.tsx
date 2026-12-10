// Pruebas de recuperación: CP-RC01 y CP-RC02
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, fillContact, submitContact, CONTACT_DATA_F01 } from './helpers';
import { fakeDb, ADMIN_EMAIL } from './fakeSupabase';

vi.mock('../lib/supabase', async () => (await import('./fakeSupabase')).supabaseMock);

describe('Pruebas de recuperación', () => {
  it('CP-RC01 permite reintentar la verificación de sesión tras una falla de red', async () => {
    const user = userEvent.setup();
    fakeDb.session = { user: { email: ADMIN_EMAIL } };
    fakeDb.sessionFailures = 1;
    renderApp('/admin/dashboard');

    expect(
      await screen.findByText(/No fue posible verificar tu sesión/)
    ).toBeInTheDocument();
    expect(screen.queryByText('Gestión de proyectos')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Gestión de proyectos')).toBeInTheDocument();
    expect(screen.queryByText(/No fue posible verificar tu sesión/)).not.toBeInTheDocument();
  });

  it('CP-RC02 conserva lo escrito tras una falla y permite reenviar el formulario', async () => {
    const user = userEvent.setup();
    fakeDb.failNext('leads', 'insert', 'Failed to fetch');
    renderApp('/contacto');
    await fillContact(user, CONTACT_DATA_F01);
    await submitContact(user);

    expect(
      await screen.findByText('No pudimos enviar tu solicitud. Intenta nuevamente en unos minutos.')
    ).toBeInTheDocument();
    expect(screen.queryByText('Solicitud enviada')).not.toBeInTheDocument();
    expect(screen.getByLabelText('NOMBRE *')).toHaveValue(CONTACT_DATA_F01.name);
    expect(screen.getByLabelText('CORREO ELECTRÓNICO *')).toHaveValue(CONTACT_DATA_F01.email);

    await submitContact(user);
    expect(await screen.findByText('Solicitud enviada')).toBeInTheDocument();
    expect(fakeDb.count('leads', 'insert')).toBe(2);
    expect(fakeDb.tables.leads).toHaveLength(1);
  });
});
