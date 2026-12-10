import { Project, ProjectStatus } from '../types';

export const PROJECT_STAGES: ProjectStatus[] = [
  'Proyecto aprobado',
  'Visita técnica',
  'Inicio de obra',
  'Trabajo en ejecución',
  'Inspección final',
  'Proyecto terminado',
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'SEFEL-2025-01',
    code: 'SEFEL-2025-01',
    title: 'Ampliación Planta Industrial Biobío',
    client: 'Empresa Industrial del Sur',
    category: 'Obras Civiles',
    location: 'Talcahuano, Biobío',
    status: 'Trabajo en ejecución',
    progress: 65,
    startDate: '10 Mar 2025',
    endDate: '28 Jun 2025',
    description:
      'Construcción de radier industrial, fundaciones y obras de soporte para nueva línea productiva.',
    image:
      'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=1200&q=80',
    photos: [
      {
        id: 'p1-1',
        url: 'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=1000&q=80',
        date: '15 Abr 2025',
        caption: 'Montaje de enfierradura y moldajes',
      },
      {
        id: 'p1-2',
        url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80',
        date: '22 Mar 2025',
        caption: 'Preparación del área de intervención',
      },
    ],
    documents: [
      { id: 'd1-1', name: 'Contrato.pdf', type: 'PDF · Documento privado' },
      { id: 'd1-2', name: 'Informe de avance.pdf', type: 'PDF · Documento privado' },
      { id: 'd1-3', name: 'Documento técnico.pdf', type: 'PDF · Documento privado' },
    ],
  },
  {
    id: 'SEFEL-2025-02',
    code: 'SEFEL-2025-02',
    title: 'Galpón de Mantenimiento Logístico',
    client: 'Logística Sur SpA',
    category: 'Estructuras Metálicas',
    location: 'San Pedro de la Paz, Biobío',
    status: 'Inspección final',
    progress: 92,
    startDate: '05 Feb 2025',
    endDate: '30 Abr 2025',
    description:
      'Fabricación y montaje de estructura metálica para nave de mantenimiento de equipos.',
    image:
      'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=1200&q=80',
    photos: [
      {
        id: 'p2-1',
        url: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=1000&q=80',
        date: '18 Abr 2025',
        caption: 'Revisión de uniones y terminaciones',
      },
      {
        id: 'p2-2',
        url: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80',
        date: '02 Mar 2025',
        caption: 'Montaje de estructura principal',
      },
    ],
    documents: [
      { id: 'd2-1', name: 'Contrato.pdf', type: 'PDF · Documento privado' },
      { id: 'd2-2', name: 'Memoria de cálculo.pdf', type: 'PDF · Documento privado' },
      { id: 'd2-3', name: 'Recepción provisoria.pdf', type: 'PDF · Documento privado' },
    ],
  },
  {
    id: 'SEFEL-2025-03',
    code: 'SEFEL-2025-03',
    title: 'Normalización Eléctrica Planta Arauco',
    client: 'Manufacturas del Pacífico',
    category: 'Electricidad',
    location: 'Coronel, Biobío',
    status: 'Proyecto terminado',
    progress: 100,
    startDate: '12 Ene 2025',
    endDate: '20 Mar 2025',
    description:
      'Renovación de tableros, canalizaciones y sistema de respaldo para línea productiva.',
    image:
      'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80',
    photos: [
      {
        id: 'p3-1',
        url: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1000&q=80',
        date: '15 Mar 2025',
        caption: 'Instalación y conexionado de tableros de fuerza',
      },
    ],
    documents: [
      { id: 'd3-1', name: 'Contrato.pdf', type: 'PDF · Documento privado' },
      { id: 'd3-2', name: 'Planos As-Built.pdf', type: 'PDF · Documento privado' },
      { id: 'd3-3', name: 'Certificado TE1.pdf', type: 'PDF · Documento privado' },
    ],
  },
];