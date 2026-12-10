// Pruebas de integración: CP-I01 a CP-I03
import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  renderApp,
  waitForProjects,
  fieldOf,
  openChat,
  sendChat,
  n8nCalls,
  WEBHOOK_URL,
} from './helpers';
import { fakeDb, ADMIN_EMAIL } from './fakeSupabase';

vi.mock('../lib/supabase', async () => (await import('./fakeSupabase')).supabaseMock);

describe('Pruebas de integración', () => {
  it('CP-I01 lee projects y project_photos y muestra el detalle completo', async () => {
    renderApp('/proyectos/SEFEL-2025-01');

    expect(
      await screen.findByRole('heading', { name: 'Ampliación Planta Industrial Biobío' })
    ).toBeInTheDocument();
    expect(screen.getByText('Talcahuano, Biobío')).toBeInTheDocument();
    expect(screen.getByText('Empresa Industrial del Sur')).toBeInTheDocument();
    expect(screen.getAllByText('Trabajo en ejecución').length).toBeGreaterThan(0);
    expect(screen.getAllByText('65%').length).toBeGreaterThan(0);
    expect(screen.getByText('10 Mar 2025')).toBeInTheDocument();
    expect(screen.getByText('Montaje de enfierradura y moldajes')).toBeInTheDocument();
    expect(screen.getByText('Preparación del área de intervención')).toBeInTheDocument();

    expect(screen.getByText('Contrato.pdf')).toBeInTheDocument();
    expect(screen.getByText('Informe de avance.pdf')).toBeInTheDocument();
    expect(screen.getByText('Documento técnico.pdf')).toBeInTheDocument();

    expect(fakeDb.count('projects', 'select')).toBe(1);
    expect(fakeDb.count('project_photos', 'select')).toBe(1);
    expect(fakeDb.count('project_documents', 'select')).toBe(1);
  });

  it('CP-I02 guarda un cambio del panel y lo refleja en indicadores y sitio público', async () => {
    const user = userEvent.setup();
    fakeDb.session = { user: { email: ADMIN_EMAIL } };
    renderApp('/admin/dashboard');
    await screen.findByText('Gestión de proyectos');

    const kpiValue = () => within(screen.getByText('Avance promedio').parentElement as HTMLElement);
    expect(kpiValue().getByText('86%')).toBeInTheDocument();

    const row = screen.getByText('Ampliación Planta Industrial Biobío').closest('tr') as HTMLElement;
    await user.click(within(row).getByRole('button', { name: 'Editar' }));
    await user.clear(fieldOf('PORCENTAJE DE AVANCE (%)'));
    await user.type(fieldOf('PORCENTAJE DE AVANCE (%)'), '80');
    await user.selectOptions(fieldOf('ESTADO'), 'Inspección final');
    await user.click(screen.getByRole('button', { name: 'Guardar proyecto' }));

    await waitFor(() => expect(kpiValue().getByText('91%')).toBeInTheDocument());
    expect(fakeDb.count('projects', 'update')).toBe(1);
    expect(fakeDb.tables.projects.find((p) => p.id === 'SEFEL-2025-01')).toMatchObject({
      progress: 80,
      status: 'Inspección final',
    });

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await waitFor(() => expect(window.location.pathname).toBe('/'));

    await user.click(document.querySelector('a[href="/proyectos"]') as HTMLElement);
    await waitForProjects();
    const card = screen.getByRole('heading', { name: 'Ampliación Planta Industrial Biobío' })
      .closest('.bg-white') as HTMLElement;
    await user.click(within(card).getByRole('link', { name: /Ver proyecto/ }));

    expect(await screen.findByText('80%', { selector: 'span' })).toBeInTheDocument();
    expect(screen.getAllByText('Inspección final').length).toBeGreaterThan(0);
  });

  it('CP-I03 pide el WhatsApp, deriva a gerencia con enlace wa.me y pausa el bot', async () => {
    vi.stubEnv('VITE_N8N_WEBHOOK_URL', WEBHOOK_URL);
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const user = userEvent.setup();
    renderApp('/');
    await openChat(user);

    const MSG1 = 'Necesito un radier industrial de 250 m2 en Talcahuano';
    const PHONE = '+56 9 1234 5678';
    const MSG3 = 'Gracias, quedo atento';
    const timeout = { timeout: 3000 };

    // Paso 1: la especificación técnica no deriva todavía; el bot pide el WhatsApp
    await sendChat(user, MSG1);
    expect(
      await screen.findByText(/necesito un número de/, {}, timeout)
    ).toBeInTheDocument();
    expect(n8nCalls(fetchMock).some((c) => c.body.event === 'HANDOFF_TO_MANAGEMENT_ALERT_EMAIL')).toBe(false);
    expect(fakeDb.tables.leads).toHaveLength(1);
    const lead = fakeDb.tables.leads[0];
    expect(lead).toMatchObject({
      phone: '+56 9',
      service_category: 'Obras Civiles',
      assigned_manager: 'Socio Gerente — División Obras Civiles',
    });

    // Paso 2: el cliente entrega su WhatsApp y el bot deriva al gerente
    await sendChat(user, PHONE);
    expect(
      await screen.findByText('Bot en pausa · Atendido por Socio Gerente (HU-04)', {}, timeout)
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Alerta enviada a contacto@sefel.cl/, {}, timeout)
    ).toBeInTheDocument();

    // El teléfono queda guardado en la tabla leads
    expect(fakeDb.tables.leads[0].phone).toBe('+56912345678');

    // Alerta a N8N con datos del lead, enlace wa.me y especificaciones
    const calls = n8nCalls(fetchMock);
    const handoff = calls.find((c) => c.body.event === 'HANDOFF_TO_MANAGEMENT_ALERT_EMAIL');
    expect(handoff).toBeDefined();
    expect(handoff!.url).toBe(WEBHOOK_URL);
    expect(handoff!.body.payload).toMatchObject({
      technicalSpecs: MSG1,
      assignedManager: 'Socio Gerente — División Obras Civiles',
      alertEmail: 'contacto@sefel.cl',
      botStatus: 'PAUSED_HUMAN_TAKEOVER',
      whatsappLink: 'https://wa.me/56912345678',
    });
    expect(handoff!.body.payload.lead).toMatchObject({
      id: lead.id,
      nombre: 'Cliente Web WhatsApp',
      telefono: '+56912345678',
      tipoObra: 'Obras Civiles',
    });

    // Conversación persistida: IA (saludo), usuario, IA (pide WhatsApp), usuario, IA (derivación), sistema
    const msgs = fakeDb.tables.lead_messages.filter((m) => m.lead_id === lead.id);
    expect(msgs.map((m) => m.sender)).toEqual(['ai', 'user', 'ai', 'user', 'ai', 'system']);

    // Paso 3: mensaje posterior con el bot en pausa: va a gerencia y la IA no responde
    await sendChat(user, MSG3);
    await waitFor(() =>
      expect(
        n8nCalls(fetchMock).some(
          (c) => c.body.event === 'CLIENT_MESSAGE_TO_HUMAN_MANAGER' && c.body.payload.text === MSG3
        )
      ).toBe(true)
    );
    await new Promise((r) => setTimeout(r, 700));
    const aiMessages = fakeDb.tables.lead_messages.filter(
      (m) => m.lead_id === lead.id && m.sender === 'ai'
    );
    expect(aiMessages).toHaveLength(3);
  });

  it('ADICIONAL no deriva sin WhatsApp ni correo; con un correo deriva indicando que no hay WhatsApp', async () => {
    vi.stubEnv('VITE_N8N_WEBHOOK_URL', WEBHOOK_URL);
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const timeout = { timeout: 3000 };

    const user = userEvent.setup();
    renderApp('/');
    await openChat(user);
    await sendChat(user, 'Necesito un radier industrial de 250 m2 en Talcahuano');
    expect(await screen.findByText(/necesito un número de/, {}, timeout)).toBeInTheDocument();

    // "No tengo" no es contacto: el bot vuelve a pedirlo y no deriva
    await sendChat(user, 'no tengo');
    await waitFor(() => expect(screen.getAllByText(/necesito un número de/)).toHaveLength(2), timeout);
    await new Promise((r) => setTimeout(r, 700));
    expect(n8nCalls(fetchMock).some((c) => c.body.event === 'HANDOFF_TO_MANAGEMENT_ALERT_EMAIL')).toBe(false);
    expect(screen.queryByText('Bot en pausa · Atendido por Socio Gerente (HU-04)')).not.toBeInTheDocument();

    // Un correo sirve como contacto: se deriva sin WhatsApp
    await sendChat(user, 'maria.fernandez@maestranza.cl');
    expect(
      await screen.findByText('Bot en pausa · Atendido por Socio Gerente (HU-04)', {}, timeout)
    ).toBeInTheDocument();

    const handoff = n8nCalls(fetchMock).find((c) => c.body.event === 'HANDOFF_TO_MANAGEMENT_ALERT_EMAIL');
    expect(handoff!.body.payload.lead).toMatchObject({
      telefono: 'No entregado',
      correo: 'maria.fernandez@maestranza.cl',
    });
    expect(handoff!.body.payload.whatsappLink).toBe('');
    expect(fakeDb.tables.leads[0]).toMatchObject({ email: 'maria.fernandez@maestranza.cl' });
  });
});
