// Simulación en memoria de Supabase (tablas y autenticación) usada por las pruebas.
// Replica la forma de las llamadas que hace el prototipo: from().select().order(),
// insert(), update().eq(), delete().eq() y auth.getSession/signIn/signOut/onAuthStateChange.

export const ADMIN_EMAIL = 'admin@sefel.cl';
export const ADMIN_PASSWORD = 'Clave-Segura-2025';

type Row = Record<string, any>;
type Op = 'select' | 'insert' | 'update' | 'delete';
type Listener = (event: string, session: unknown) => void;

const SEED_PROJECTS: Row[] = [
  {
    id: 'SEFEL-2025-01', code: 'SEFEL-2025-01', title: 'Ampliación Planta Industrial Biobío',
    client: 'Empresa Industrial del Sur', category: 'Obras Civiles', location: 'Talcahuano, Biobío',
    status: 'Trabajo en ejecución', progress: 65, start_date: '10 Mar 2025', end_date: '28 Jun 2025',
    description: 'Construcción de radier industrial, fundaciones y obras de soporte para nueva línea productiva.',
    image: 'https://example.test/sefel-01.jpg', created_at: '2025-03-01T10:00:00Z',
  },
  {
    id: 'SEFEL-2025-02', code: 'SEFEL-2025-02', title: 'Galpón de Mantenimiento Logístico',
    client: 'Logística Sur SpA', category: 'Estructuras Metálicas', location: 'San Pedro de la Paz, Biobío',
    status: 'Inspección final', progress: 92, start_date: '05 Feb 2025', end_date: '30 Abr 2025',
    description: 'Fabricación y montaje de estructura metálica para nave de mantenimiento de equipos.',
    image: 'https://example.test/sefel-02.jpg', created_at: '2025-02-01T10:00:00Z',
  },
  {
    id: 'SEFEL-2025-03', code: 'SEFEL-2025-03', title: 'Normalización Eléctrica Planta Arauco',
    client: 'Manufacturas del Pacífico', category: 'Electricidad', location: 'Coronel, Biobío',
    status: 'Proyecto terminado', progress: 100, start_date: '12 Ene 2025', end_date: '20 Mar 2025',
    description: 'Renovación de tableros, canalizaciones y sistema de respaldo para línea productiva.',
    image: 'https://example.test/sefel-03.jpg', created_at: '2025-01-01T10:00:00Z',
  },
];

const SEED_DOCUMENTS: Row[] = [
  { id: 'd1-1', project_id: 'SEFEL-2025-01', name: 'Contrato.pdf', type: 'PDF · Documento privado' },
  { id: 'd1-2', project_id: 'SEFEL-2025-01', name: 'Informe de avance.pdf', type: 'PDF · Documento privado' },
  { id: 'd1-3', project_id: 'SEFEL-2025-01', name: 'Documento técnico.pdf', type: 'PDF · Documento privado' },
];

const SEED_PHOTOS: Row[] = [
  { id: 'p1-1', project_id: 'SEFEL-2025-01', url: 'https://example.test/p1-1.jpg', caption: 'Montaje de enfierradura y moldajes', taken_on: '15 Abr 2025' },
  { id: 'p1-2', project_id: 'SEFEL-2025-01', url: 'https://example.test/p1-2.jpg', caption: 'Preparación del área de intervención', taken_on: '22 Mar 2025' },
  { id: 'p2-1', project_id: 'SEFEL-2025-02', url: 'https://example.test/p2-1.jpg', caption: 'Revisión de uniones y terminaciones', taken_on: '18 Abr 2025' },
  { id: 'p2-2', project_id: 'SEFEL-2025-02', url: 'https://example.test/p2-2.jpg', caption: 'Montaje de estructura principal', taken_on: '02 Mar 2025' },
  { id: 'p3-1', project_id: 'SEFEL-2025-03', url: 'https://example.test/p3-1.jpg', caption: 'Instalación y conexionado de tableros de fuerza', taken_on: '15 Mar 2025' },
];

class FakeDb {
  tables: Record<string, Row[]> = {};
  calls: { table: string; op: string }[] = [];
  completed: Record<string, number> = {};
  signOutCalls = 0;
  session: { user: { email: string } } | null = null;
  sessionFailures = 0;
  private failRules: { table: string; op: Op; message: string }[] = [];
  private listeners: Listener[] = [];

  reset() {
    this.tables = {
      projects: structuredClone(SEED_PROJECTS),
      project_photos: structuredClone(SEED_PHOTOS),
      project_documents: structuredClone(SEED_DOCUMENTS),
      leads: [],
      lead_messages: [],
    };
    this.calls = [];
    this.completed = {};
    this.signOutCalls = 0;
    this.session = null;
    this.sessionFailures = 0;
    this.failRules = [];
    this.listeners = [];
  }

  /** La próxima operación sobre tabla/op devuelve un error de red. */
  failNext(table: string, op: Op, message = 'Failed to fetch') {
    this.failRules.push({ table, op, message });
  }

  takeFailure(table: string, op: Op): string | null {
    const i = this.failRules.findIndex((r) => r.table === table && r.op === op);
    if (i < 0) return null;
    const [rule] = this.failRules.splice(i, 1);
    return rule.message;
  }

  count(table: string, op?: string) {
    return this.calls.filter((c) => c.table === table && (op === undefined || c.op === op)).length;
  }

  markCompleted(table: string) {
    this.completed[table] = (this.completed[table] ?? 0) + 1;
  }

  addListener(l: Listener) {
    this.listeners.push(l);
  }

  removeListener(l: Listener) {
    this.listeners = this.listeners.filter((x) => x !== l);
  }

  notify(event: string, session: unknown) {
    [...this.listeners].forEach((l) => l(event, session));
  }
}

export const fakeDb = new FakeDb();
fakeDb.reset();

function execute(
  table: string,
  op: Op,
  work: () => Row[] | null
): Promise<{ data: unknown; error: { message: string } | null }> {
  fakeDb.calls.push({ table, op });
  return Promise.resolve().then(() => {
    const message = fakeDb.takeFailure(table, op);
    if (message) return { data: null, error: { message } };
    try {
      const data = work();
      fakeDb.markCompleted(table);
      return { data, error: null };
    } catch (e) {
      return { data: null, error: { message: (e as Error).message } };
    }
  });
}

function thenable<T>(exec: () => Promise<T>) {
  return { then: (res: (v: T) => unknown, rej?: (e: unknown) => unknown) => exec().then(res, rej) };
}

function from(table: string) {
  const rows = () => fakeDb.tables[table];
  return {
    select(_columns?: string) {
      let orderCol: string | null = null;
      let ascending = true;
      const query = {
        order(column: string, opts?: { ascending?: boolean }) {
          orderCol = column;
          ascending = opts?.ascending !== false;
          return query;
        },
        then(res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) {
          return execute(table, 'select', () => {
            const copy = rows().map((r) => ({ ...r }));
            if (orderCol) {
              const col = orderCol;
              copy.sort((a, b) => {
                const x = a[col] ?? '';
                const y = b[col] ?? '';
                return (x < y ? -1 : x > y ? 1 : 0) * (ascending ? 1 : -1);
              });
            }
            return copy;
          }).then(res, rej);
        },
      };
      return query;
    },
    insert(row: Row) {
      return thenable(() =>
        execute(table, 'insert', () => {
          if (table === 'projects' && rows().some((r) => r.id === row.id)) {
            throw new Error(`duplicate key value violates unique constraint "${table}_pkey"`);
          }
          rows().push({ created_at: new Date().toISOString(), ...row });
          return null;
        })
      );
    },
    update(fields: Row) {
      return {
        eq(column: string, value: unknown) {
          return thenable(() =>
            execute(table, 'update', () => {
              rows().filter((r) => r[column] === value).forEach((r) => Object.assign(r, fields));
              return null;
            })
          );
        },
      };
    },
    delete() {
      return {
        eq(column: string, value: unknown) {
          return thenable(() =>
            execute(table, 'delete', () => {
              fakeDb.tables[table] = rows().filter((r) => r[column] !== value);
              return null;
            })
          );
        },
      };
    },
  };
}

export const fakeSupabase = {
  from,
  auth: {
    getSession() {
      fakeDb.calls.push({ table: 'auth', op: 'getSession' });
      if (fakeDb.sessionFailures > 0) {
        fakeDb.sessionFailures -= 1;
        return Promise.reject(new TypeError('Failed to fetch'));
      }
      return Promise.resolve({ data: { session: fakeDb.session }, error: null });
    },
    onAuthStateChange(callback: Listener) {
      fakeDb.addListener(callback);
      return { data: { subscription: { unsubscribe: () => fakeDb.removeListener(callback) } } };
    },
    signInWithPassword({ email, password }: { email: string; password: string }) {
      fakeDb.calls.push({ table: 'auth', op: 'signIn' });
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        fakeDb.session = { user: { email } };
        fakeDb.notify('SIGNED_IN', fakeDb.session);
        return Promise.resolve({ data: { session: fakeDb.session }, error: null });
      }
      return Promise.resolve({ data: { session: null }, error: { message: 'Invalid login credentials' } });
    },
    signOut() {
      fakeDb.calls.push({ table: 'auth', op: 'signOut' });
      fakeDb.signOutCalls += 1;
      fakeDb.session = null;
      // Igual que supabase-js: al cerrar sesión se notifica a los suscriptores.
      fakeDb.notify('SIGNED_OUT', null);
      return Promise.resolve({ error: null });
    },
  },
};

export const supabaseMock = { supabase: fakeSupabase };
