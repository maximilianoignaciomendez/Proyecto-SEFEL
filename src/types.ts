export type ServiceCategory =
  | 'Obras Civiles'
  | 'Estructuras Metálicas'
  | 'Electricidad';

export type ProjectStatus =
  | 'Proyecto aprobado'
  | 'Visita técnica'
  | 'Inicio de obra'
  | 'Trabajo en ejecución'
  | 'Inspección final'
  | 'Proyecto terminado';

export interface ProjectPhoto {
  id: string;
  url: string;
  caption: string;
  date: string;
}

export interface ProjectDocument {
  id: string;
  name: string;
  type: string;
}

export interface Project {
  id: string;
  code: string;
  title: string;
  client: string;
  category: ServiceCategory;
  location: string;
  status: ProjectStatus;
  progress: number;
  startDate: string;
  endDate: string;
  description: string;
  image: string;
  photos: ProjectPhoto[];
  documents: ProjectDocument[];
}