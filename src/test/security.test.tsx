// Pruebas de seguridad: CP-S01 a CP-S04
import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, waitForProjects } from './helpers';
import { fakeDb, ADMIN_EMAIL, ADMIN_PASSWORD } from './fakeSupabase';

vi.mock('../lib/supabase', async () => (await import('./fakeSupabase')).supabaseMock);

describe('Pruebas de seguridad', () => {
  it('CP-S01 bloquea el acceso directo al panel sin sesión', async () => {
    renderApp('/admin/dashboard');

    expect(await screen.findByText('Acceso administración')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin');
    expect(screen.queryByText('Gestión de proyectos')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crear proyecto' })).not.toBeInTheDocument();
  });

  it('CP-S02 no revela si falló el correo o la contraseña y el acceso válido funciona', async () => {
    const user = userEvent.setup();
    renderApp('/admin');
    const email = document.getElementById('email') as HTMLInputElement;
    const password = document.getElementById('password') as HTMLInputElement;
    const submit = () => user.click(screen.getByRole('button', { name: 'Ingresar' }));
    const MSG = 'Credenciales no válidas. Intente nuevamente.';

    // Intento 1: contraseña incorrecta
    await user.type(email, 'admin@sefel.cl');
    await user.type(password, 'contraseña incorrecta123');
    await submit();
    expect(await screen.findByText(MSG)).toBeInTheDocument();
    const msg1 = screen.getByText(MSG).textContent;

    // Intento 2: correo inexistente
    await user.clear(email);
    await user.clear(password);
    await user.type(email, 'intruso@dominio.cl');
    await user.type(password, 'cualquiera123');
    await submit();
    await waitFor(() => expect(fakeDb.count('auth', 'signIn')).toBe(2));
    expect(screen.getByText(MSG).textContent).toBe(msg1);
    expect(window.location.pathname).toBe('/admin');

    // Campo de contraseña oculto
    expect(password).toHaveAttribute('type', 'password');

    // Intento 3: credenciales válidas
    await user.clear(email);
    await user.clear(password);
    await user.type(email, ADMIN_EMAIL);
    await user.type(password, ADMIN_PASSWORD);
    await submit();
    expect(await screen.findByText('Gestión de proyectos')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/dashboard');
  });

  it('CP-S03 el cierre de sesión invalida la sesión de Supabase', async () => {
    const user = userEvent.setup();
    fakeDb.session = { user: { email: ADMIN_EMAIL } };
    renderApp('/admin/dashboard');
    await screen.findByText('Gestión de proyectos');

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(fakeDb.signOutCalls).toBe(1);
    expect(fakeDb.session).toBeNull();
  });

  it('CP-S04 muestra el contenido malicioso como texto y no ejecuta scripts', async () => {
    const alertSpy = vi.fn();
    window.alert = alertSpy;
    fakeDb.tables.projects.push({
      id: 'XSS-01',
      code: 'XSS-01',
      title: '<img src=x onerror="alert(\'xss\')">',
      client: '<b>Cliente</b>',
      category: 'Obras Civiles',
      location: 'Talcahuano, Biobío',
      status: 'Proyecto aprobado',
      progress: 0,
      start_date: null,
      end_date: null,
      description: '<script>window.__xss = true</script>',
      image: 'https://example.test/xss.jpg',
      created_at: '2026-01-01T00:00:00Z',
    });

    const { container } = renderApp('/proyectos/XSS-01');
    expect(
      await screen.findByText('<img src=x onerror="alert(\'xss\')">')
    ).toBeInTheDocument();
    expect(screen.getByText('<b>Cliente</b>')).toBeInTheDocument();

    expect(container.querySelector('img[src="x"]')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
    expect((window as unknown as { __xss?: boolean }).__xss).toBeUndefined();
    expect(alertSpy).not.toHaveBeenCalled();
    void waitForProjects;
  });
});
