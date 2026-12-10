import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Project } from '../types';
import { supabase } from '../lib/supabase.ts';

interface ProjectContextType {
  projects: Project[];
  loading: boolean;
  error: string | null;
  addProject: (project: Project) => Promise<void>;
  updateProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  getProjectByCode: (code: string) => Project | undefined;
  reload: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

type ProjectRow = {
  id: string;
  code: string;
  title: string;
  client: string | null;
  category: Project['category'];
  location: string | null;
  status: Project['status'];
  progress: number;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  image: string | null;
};

type PhotoRow = { id: string; project_id: string; url: string; caption: string | null; taken_on: string | null };

type DocumentRow = { id: string; project_id: string; name: string; type: string | null };

const mapProject = (row: ProjectRow, photos: PhotoRow[], documents: DocumentRow[]): Project => ({
  id: row.id,
  code: row.code,
  title: row.title,
  client: row.client ?? '',
  category: row.category,
  location: row.location ?? '',
  status: row.status,
  progress: row.progress,
  startDate: row.start_date ?? '',
  endDate: row.end_date ?? '',
  description: row.description ?? '',
  image: row.image ?? '',
  photos: photos
    .filter((p) => p.project_id === row.id)
    .map((p) => ({ id: p.id, url: p.url, caption: p.caption ?? '', date: p.taken_on ?? '' })),
  documents: documents
    .filter((d) => d.project_id === row.id)
    .map((d) => ({ id: d.id, name: d.name, type: d.type ?? '' })),
});

// Convierte un Project de la aplicación a la forma de la tabla projects
const toRow = (p: Project) => ({
  id: p.id,
  code: p.code,
  title: p.title,
  client: p.client || null,
  category: p.category,
  location: p.location || null,
  status: p.status,
  progress: p.progress,
  start_date: p.startDate || null,
  end_date: p.endDate || null,
  description: p.description || null,
  image: p.image || null,
});

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data: rows, error: projectsError } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (projectsError) {
      setError('No se pudieron cargar los proyectos. Intente nuevamente en unos minutos.');
      console.error('Error al leer projects:', projectsError.message);
      setLoading(false);
      return;
    }

    const { data: photos, error: photosError } = await supabase
      .from('project_photos')
      .select('*');

    if (photosError) {
      console.error('Error al leer project_photos:', photosError.message);
    }

    // Los documentos son opcionales: si la tabla no existe o no es legible, el catálogo sigue cargando.
    const { data: documents, error: documentsError } = await supabase
      .from('project_documents')
      .select('*');

    if (documentsError) {
      console.error('Error al leer project_documents:', documentsError.message);
    }

    setProjects(
      ((rows ?? []) as ProjectRow[]).map((row) =>
        mapProject(row, (photos ?? []) as PhotoRow[], (documents ?? []) as DocumentRow[])
      )
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Las funciones de escritura lanzan un error si Supabase lo rechaza,
  // para que el panel pueda mostrarlo al usuario.
  const addProject = async (project: Project) => {
    const { error: insertError } = await supabase.from('projects').insert(toRow(project));
    if (insertError) throw new Error(insertError.message);
    await reload();
  };

  const updateProject = async (project: Project) => {
    const { id, ...fields } = toRow(project);
    const { error: updateError } = await supabase.from('projects').update(fields).eq('id', id);
    if (updateError) throw new Error(updateError.message);
    await reload();
  };

  const deleteProject = async (id: string) => {
    const { error: deleteError } = await supabase.from('projects').delete().eq('id', id);
    if (deleteError) throw new Error(deleteError.message);
    await reload();
  };

  const getProjectByCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    return projects.find(
      (p) => p.code.toUpperCase() === normalized || p.id.toUpperCase() === normalized
    );
  };

  return (
    <ProjectContext.Provider
      value={{ projects, loading, error, addProject, updateProject, deleteProject, getProjectByCode, reload }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects debe usarse dentro de un ProjectProvider');
  }
  return context;
};