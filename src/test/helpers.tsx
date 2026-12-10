import { act, render, screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { expect } from 'vitest';
import App from '../App';
import { fakeDb } from './fakeSupabase';

export const WEBHOOK_URL = 'https://n8n.test/webhook/sefel';

export const CONTACT_DATA_F01 = {
  name: 'María Fernández Soto',
  company: 'Maestranza Biobío Ltda.',
  phone: '+56 9 8765 4321',
  email: 'mfernandez@maestranzabiobio.cl',
  category: 'Estructuras Metálicas',
  location: 'Coronel, Biobío',
  description: 'Galpón de 20 x 40 m para bodega de repuestos',
};

export const CONTACT_LABELS = [
  'NOMBRE *',
  'EMPRESA *',
  'TELÉFONO *',
  'CORREO ELECTRÓNICO *',
  'TIPO DE OBRA *',
  'COMUNA / UBICACIÓN *',
  'DESCRIPCIÓN DE LA NECESIDAD *',
];

/** Monta la aplicación completa en una ruta concreta. */
export function renderApp(path: string) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

/** Espera a que ProjectContext termine de leer la tabla projects. */
export async function waitForProjects() {
  await waitFor(() => expect(fakeDb.count('projects', 'select')).toBeGreaterThan(0));
  await waitFor(() => expect(fakeDb.completed.projects ?? 0).toBeGreaterThan(0));
  await act(async () => {});
}

/** Campo asociado a una etiqueta del panel (sus etiquetas no usan htmlFor). */
export function fieldOf(label: string): HTMLElement {
  const el = screen.getByText(label, { selector: 'label' });
  const field = el.parentElement?.querySelector('input, select, textarea');
  if (!field) throw new Error(`No hay campo para la etiqueta ${label}`);
  return field as HTMLElement;
}

export async function fillContact(user: UserEvent, data: Record<string, string>) {
  await user.type(screen.getByLabelText('NOMBRE *'), data.name);
  await user.type(screen.getByLabelText('EMPRESA *'), data.company);
  await user.type(screen.getByLabelText('TELÉFONO *'), data.phone);
  await user.type(screen.getByLabelText('CORREO ELECTRÓNICO *'), data.email);
  await user.selectOptions(screen.getByLabelText('TIPO DE OBRA *'), data.category);
  await user.type(screen.getByLabelText('COMUNA / UBICACIÓN *'), data.location);
  await user.type(screen.getByLabelText('DESCRIPCIÓN DE LA NECESIDAD *'), data.description);
}

export async function submitContact(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
}

export async function openChat(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: /WhatsApp IA/ }));
}

export async function sendChat(user: UserEvent, text: string) {
  await user.type(
    screen.getByPlaceholderText(/Especifica medidas|Escribe un mensaje para el Gerente/),
    text
  );
  await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
}

export function n8nCalls(fetchMock: { mock: { calls: unknown[][] } }) {
  return fetchMock.mock.calls.map(([url, init]) => ({
    url: url as string,
    body: JSON.parse((init as RequestInit).body as string),
  }));
}
