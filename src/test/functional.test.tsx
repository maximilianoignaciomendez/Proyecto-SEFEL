// Pruebas funcionales: CP-F01 a CP-F07
import { describe, it, expect, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  renderApp,
  waitForProjects,
  fieldOf,
  fillContact,
  submitContact,
  openChat,
  sendChat,
  CONTACT_DATA_F01,
} from './helpers';
import { fakeDb, ADMIN_EMAIL } from './fakeSupabase';

vi.mock('../lib/supabase', async () => (await import('./fakeSupabase')).supabaseMock);

describe('Pruebas funcionales', () => {
  it('CP-F01 registra una solicitud válida y confirma al cliente', async () => {
    const user = userEvent.setup();
    renderApp('/contacto');
    await fillContact(user, CONTACT_DATA_F01);
    await submitContact(user);

    expect(await screen.findByText('Solicitud enviada')).toBeInTheDocument();
    expect(
      screen.getByText('Nos pondremos en contacto contigo en menos de 24 horas.')
    ).toBeInTheDocument();
    expect(fakeDb.tables.leads).toHaveLength(1);
    const lead = fakeDb.tables.leads[0];
    expect(lead.id).toMatch(/^L-\d+-[a-z0-9]+$/);
    expect(lead).toMatchObject({
      name: 'María Fernández Soto',
      company: 'Maestranza Biobío Ltda.',
      phone: '+56 9 8765 4321',
      email: 'mfernandez@maestranzabiobio.cl',
      service_category: 'Estructuras Metálicas',
      location: 'Coronel, Biobío',
      initial_description: 'Galpón de 20 x 40 m para bodega de repuestos',
    });
  });

  it('CP-F02 acepta o rechaza el teléfono según el patrón de 8 a 20 dígitos', async () => {
    const cases = [
      { phone: '1234567', ok: false },
      { phone: '12345678', ok: true },
      { phone: '12345678901234567890', ok: true },
      { phone: '123456789012345678901', ok: false },
      { phone: '+56 9 ABCD 4321', ok: false },
    ];
    for (const c of cases) {
      fakeDb.reset();
      const user = userEvent.setup();
      const { unmount } = renderApp('/contacto');
      await fillContact(user, { ...CONTACT_DATA_F01, phone: c.phone });
      await submitContact(user);

      if (c.ok) {
        expect(await screen.findByText('Solicitud enviada')).toBeInTheDocument();
        expect(fakeDb.tables.leads).toHaveLength(1);
      } else {
        expect(
          await screen.findByText('Ingrese un teléfono válido, por ejemplo +56 9 1234 5678.')
        ).toBeInTheDocument();
        expect(fakeDb.tables.leads).toHaveLength(0);
      }
      unmount();
    }
  });

  it('CP-F03 filtra el catálogo por especialidad y vuelve a mostrar todos', async () => {
    const user = userEvent.setup();
    renderApp('/proyectos');
    await waitForProjects();
    expect(await screen.findByText('Ampliación Planta Industrial Biobío')).toBeInTheDocument();
    expect(screen.getByText('Galpón de Mantenimiento Logístico')).toBeInTheDocument();
    expect(screen.getByText('Normalización Eléctrica Planta Arauco')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Electricidad' }));
    expect(screen.getByText('Normalización Eléctrica Planta Arauco')).toBeInTheDocument();
    expect(screen.queryByText('Ampliación Planta Industrial Biobío')).not.toBeInTheDocument();
    expect(screen.queryByText('Galpón de Mantenimiento Logístico')).not.toBeInTheDocument();
    expect(window.location.search).toBe('?categoria=Electricidad');

    await user.click(screen.getByRole('button', { name: 'Todos' }));
    expect(screen.getByText('Ampliación Planta Industrial Biobío')).toBeInTheDocument();
    expect(screen.getByText('Galpón de Mantenimiento Logístico')).toBeInTheDocument();
    expect(screen.getByText('Normalización Eléctrica Planta Arauco')).toBeInTheDocument();
    expect(window.location.search).toBe('');
  });

  it('CP-F04 acepta un código en minúsculas y con espacios laterales', async () => {
    const user = userEvent.setup();
    renderApp('/carpeta-virtual');
    await waitForProjects();
    await user.type(screen.getByPlaceholderText('SEFEL-2025-01'), '  sefel-2025-02  {Enter}');

    expect(await screen.findByText('PROYECTO SEFEL-2025-02')).toBeInTheDocument();
    expect(screen.getByText('Galpón de Mantenimiento Logístico')).toBeInTheDocument();
    expect(screen.getAllByText('92%').length).toBeGreaterThan(0);
    expect(window.location.pathname).toBe('/proyectos/SEFEL-2025-02');
  });

  it('CP-F05 rechaza un código inexistente sin navegar', async () => {
    const user = userEvent.setup();
    renderApp('/carpeta-virtual');
    await waitForProjects();
    await user.type(screen.getByPlaceholderText('SEFEL-2025-01'), 'SEFEL-2099-99{Enter}');

    expect(
      await screen.findByText('Código no encontrado. Verifica e intenta nuevamente.')
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/carpeta-virtual');
  });

  it('CP-F06 crea un proyecto con el código correlativo y lo muestra en la tabla', async () => {
    const user = userEvent.setup();
    fakeDb.session = { user: { email: ADMIN_EMAIL } };
    renderApp('/admin/dashboard');
    expect(await screen.findByText('Gestión de proyectos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Crear proyecto' }));
    expect(fieldOf('CÓDIGO')).toHaveValue('SEFEL-2025-04');
    expect(fieldOf('ESTADO')).toHaveValue('Proyecto aprobado');
    expect(fieldOf('PORCENTAJE DE AVANCE (%)')).toHaveValue(10);

    await user.type(fieldOf('NOMBRE DEL PROYECTO'), 'Montaje Estructura Soporte Chancado');
    await user.type(fieldOf('CLIENTE'), 'Minera Biobío SpA');
    await user.clear(fieldOf('UBICACIÓN'));
    await user.type(fieldOf('UBICACIÓN'), 'Lota, Biobío');
    await user.selectOptions(fieldOf('TIPO DE OBRA'), 'Estructuras Metálicas');
    await user.type(
      fieldOf('DESCRIPCIÓN'),
      'Montaje de estructura de soporte para chancador primario'
    );
    await user.click(screen.getByRole('button', { name: 'Guardar proyecto' }));

    expect(await screen.findByText('Montaje Estructura Soporte Chancado')).toBeInTheDocument();
    expect(screen.queryByText('FORMULARIO DE PROYECTO')).not.toBeInTheDocument();
    const row = fakeDb.tables.projects.find((p) => p.code === 'SEFEL-2025-04');
    expect(row).toMatchObject({
      id: 'SEFEL-2025-04',
      code: 'SEFEL-2025-04',
      title: 'Montaje Estructura Soporte Chancado',
      client: 'Minera Biobío SpA',
      location: 'Lota, Biobío',
      category: 'Estructuras Metálicas',
      status: 'Proyecto aprobado',
      progress: 10,
      description: 'Montaje de estructura de soporte para chancador primario',
    });
    const tableRow = screen.getByText('Montaje Estructura Soporte Chancado').closest('tr') as HTMLElement;
    expect(within(tableRow).getByText('10%')).toBeInTheDocument();
  });

  it('CP-F07 aplica la regla de no presupuestar solo con menos de 65 caracteres', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await openChat(user);

    const prefix = 'Quisiera saber el precio ';
    const msgA = prefix + 'x'.repeat(64 - prefix.length);
    const msgB = prefix + 'x'.repeat(65 - prefix.length);
    expect(msgA).toHaveLength(64);
    expect(msgB).toHaveLength(65);

    await sendChat(user, msgA);
    expect(
      await screen.findByText(/no emitimos presupuestos automáticos/, {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Entendido\. Recuerda que soy/)).not.toBeInTheDocument();

    await sendChat(user, msgB);
    expect(
      await screen.findByText(/Entendido\. Recuerda que soy/, {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/no emitimos presupuestos automáticos/)).toHaveLength(1);
  });
});
