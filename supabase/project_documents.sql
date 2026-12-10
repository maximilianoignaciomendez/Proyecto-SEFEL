-- Tabla de documentos de la Carpeta Virtual (ejecutar en el SQL Editor de Supabase).
-- ProjectContext la lee con: supabase.from('project_documents').select('*')

create table if not exists public.project_documents (
  id text primary key,
  project_id text not null references public.projects (id) on delete cascade,
  name text not null,
  type text not null default 'PDF · Documento privado'
);

alter table public.project_documents enable row level security;

-- IMPORTANTE: no se crea ninguna política de lectura a propósito.
-- Con RLS activo y sin políticas, el cliente anónimo recibe una lista vacía y no
-- puede leer los documentos. Antes de mostrarlos en la Carpeta Virtual, define
-- quién puede leerlos (por ejemplo, solo administradores autenticados, o un
-- acceso controlado por código de seguimiento). Una política "using (true)" los
-- expondría a cualquiera que tenga la clave pública del sitio.

-- Ejemplo de datos (opcional):
-- insert into public.project_documents (id, project_id, name) values
--   ('d1-1', 'SEFEL-2025-01', 'Contrato.pdf'),
--   ('d1-2', 'SEFEL-2025-01', 'Informe de avance.pdf'),
--   ('d1-3', 'SEFEL-2025-01', 'Documento técnico.pdf');
