// Pruebas de usabilidad: CP-U01 y CP-U02
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderApp, openChat, CONTACT_LABELS } from './helpers';
import { fakeDb, ADMIN_EMAIL } from './fakeSupabase';

vi.mock('../lib/supabase', async () => (await import('./fakeSupabase')).supabaseMock);

describe('Pruebas de usabilidad', () => {
  it('CP-U01 asocia cada etiqueta del formulario de contacto con su campo', async () => {
    const user = userEvent.setup();
    renderApp('/contacto');

    for (const text of CONTACT_LABELS) {
      const field = screen.getByLabelText(text);
      expect(field).toBeInTheDocument();
      await user.click(screen.getByText(text, { selector: 'label' }));
      expect(field).toHaveFocus();
    }
  });

  it('CP-U02 informa desde el primer mensaje que el usuario conversa con una IA', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const launcher = screen.getByRole('button', { name: /WhatsApp IA/ });
    expect(launcher.textContent).toContain('1');
    expect(screen.queryByText('Bot IA Activo')).not.toBeInTheDocument();

    await openChat(user);

    expect(screen.getByText('Transparencia IA (RNF-07):')).toBeInTheDocument();
    expect(screen.getByText('Bot IA Activo')).toBeInTheDocument();
    expect(screen.getByText(/Asistente Virtual con Inteligencia Artificial de SEFEL/)).toBeInTheDocument();
    expect(screen.getByText(/\(no un operador humano\)/)).toBeInTheDocument();
  });

  // Verificación adicional (fuera de los 20 casos del plan): el formulario de administración
  // asocia sus etiquetas con los campos, igual que el de contacto (CP-U01).
  it('ADICIONAL formulario de administración: etiquetas asociadas a sus campos', async () => {
    const user = userEvent.setup();
    fakeDb.session = { user: { email: ADMIN_EMAIL } };
    renderApp('/admin/dashboard');
    await screen.findByText('Gestión de proyectos');
    await user.click(screen.getByRole('button', { name: 'Crear proyecto' }));

    for (const text of [
      'NOMBRE DEL PROYECTO',
      'CLIENTE',
      'CÓDIGO',
      'UBICACIÓN',
      'TIPO DE OBRA',
      'ESTADO',
      'PORCENTAJE DE AVANCE (%)',
      'DESCRIPCIÓN',
    ]) {
      const field = screen.getByLabelText(text);
      await user.click(screen.getByText(text, { selector: 'label' }));
      expect(field).toHaveFocus();
    }
  });
});
