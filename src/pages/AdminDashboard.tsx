import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  FolderKanban,
  FileText,
  ArrowLeft,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { Project, ProjectStatus, ServiceCategory } from '../types';
import { PROJECT_STAGES } from '../data/mockData';
import { supabase } from '../lib/supabase';

export const AdminDashboard: React.FC = () => {
  const { projects, addProject, updateProject, deleteProject } = useProjects();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    client: '',
    code: '',
    location: '',
    category: 'Obras Civiles' as ServiceCategory,
    status: 'Trabajo en ejecución' as ProjectStatus,
    progress: 0,
    description: '',
  });

  const activeProjectsCount = projects.filter(
    (p) => p.status !== 'Proyecto terminado'
  ).length;

  const averageProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce((acc, p) => acc + p.progress, 0) / projects.length
        )
      : 0;

  // Cierra la sesión de Supabase (no solo navega) para que, en un equipo
  // compartido, el panel no quede accesible sin credenciales.
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error al cerrar sesión:', error.message);
    }
    navigate('/', { replace: true });
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      client: project.client,
      code: project.code,
      location: project.location,
      category: project.category,
      status: project.status,
      progress: project.progress,
      description: project.description,
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingProject(null);
    const nextNum = String(projects.length + 1).padStart(2, '0');
    setFormData({
      title: '',
      client: '',
      code: `SEFEL-2025-${nextNum}`,
      location: 'Concepción, Biobío',
      category: 'Obras Civiles',
      status: 'Proyecto aprobado',
      progress: 10,
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await updateProject({
          ...editingProject,
          ...formData,
          progress: Number(formData.progress),
        });
      } else {
        const newProj: Project = {
          id: formData.code,
          code: formData.code,
          title: formData.title,
          client: formData.client,
          location: formData.location,
          category: formData.category,
          status: formData.status,
          progress: Number(formData.progress),
          startDate: '',
          endDate: '',
          description: formData.description,
          image:
            'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=1200&q=80',
          photos: [],
          documents: [],
        };
        await addProject(newProj);
      }
      setIsModalOpen(false);
    } catch (err) {
      window.alert(
        'No se pudo guardar el proyecto: ' + (err instanceof Error ? err.message : 'error desconocido')
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar este proyecto? Esta acción no se puede deshacer.')) return;
    try {
      await deleteProject(id);
    } catch (err) {
      window.alert('No se pudo eliminar: ' + (err instanceof Error ? err.message : 'error desconocido'));
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      {/* Sidebar izquierdo */}
      <aside className="w-56 bg-[#0D1B17] text-white flex flex-col justify-between p-5 shrink-0">
        <div>
          <Link to="/" className="flex items-center gap-3 mb-10 px-2">
            <div className="w-8 h-8 rounded bg-[#F59E0B] text-[#0D1B17] flex items-center justify-center">
              <Building2 className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="leading-none">
              <span className="block font-bold tracking-wider text-sm text-white">
                SEFEL
              </span>
              <span className="block text-[8px] tracking-[0.18em] text-gray-400 uppercase mt-0.5">
                PANEL ADMIN
              </span>
            </div>
          </Link>

          <nav className="space-y-1">
            <button
              type="button"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-xs font-semibold bg-white/10 text-white border-l-2 border-[#F59E0B]"
            >
              <FolderKanban className="w-4 h-4 text-[#F59E0B]" />
              <span>Proyectos</span>
            </button>
            <button
              type="button"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-xs text-gray-400 hover:text-white transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Documentos</span>
            </button>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex items-center gap-2 text-xs text-gray-400 hover:text-white px-2 py-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Cerrar sesión</span>
        </button>
      </aside>

      {/* Área principal */}
      <main className="flex-1 p-8 md:p-10 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[#F59E0B] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
                ADMINISTRACIÓN
              </p>
              <h1 className="text-2xl md:text-3xl font-bold text-[#0D1B17]">
                Gestión de proyectos
              </h1>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="bg-[#F59E0B] hover:bg-[#D97706] text-[#0D1B17] font-semibold text-xs px-4 py-2.5 rounded inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear proyecto</span>
            </button>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <div className="bg-white p-5 rounded border border-gray-200 flex items-center justify-between">
              <span className="text-xs text-gray-500">Proyectos activos</span>
              <span className="text-2xl font-bold text-[#0D1B17]">
                {activeProjectsCount}
              </span>
            </div>
            <div className="bg-white p-5 rounded border border-gray-200 flex items-center justify-between">
              <span className="text-xs text-gray-500">Avance promedio</span>
              <span className="text-2xl font-bold text-[#0D1B17]">
                {averageProgress}%
              </span>
            </div>
            <div className="bg-white p-5 rounded border border-gray-200 flex items-center justify-between">
              <span className="text-xs text-gray-500">Clientes registrados</span>
              <span className="text-2xl font-bold text-[#0D1B17]">
                {projects.length}
              </span>
            </div>
          </div>

          {/* Tabla */}
          <div className="bg-white rounded border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-[9px] font-bold tracking-wider text-gray-400 uppercase bg-gray-50/60">
                  <th className="py-3.5 px-5">PROYECTO</th>
                  <th className="py-3.5 px-4">CLIENTE</th>
                  <th className="py-3.5 px-4">ESTADO</th>
                  <th className="py-3.5 px-4">AVANCE</th>
                  <th className="py-3.5 px-5 text-right">ACCIONES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50/50">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={project.image}
                          alt={project.title}
                          className="w-10 h-10 rounded object-cover shrink-0"
                        />
                        <div>
                          <span className="block font-bold text-[#0D1B17]">
                            {project.title}
                          </span>
                          <span className="block text-[10px] text-gray-400">
                            {project.code} · {project.category}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-600">{project.client}</td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 text-gray-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        {project.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#F59E0B] rounded-full"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-gray-700">
                          {project.progress}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          className="border border-gray-200 hover:bg-gray-100 text-[#0D1B17] font-medium px-3 py-1 rounded text-[11px] transition-colors"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(project.id)}
                          className="text-gray-400 hover:text-red-600 p-1 transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal Crear / Actualizar */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded border border-gray-200 w-full max-w-lg p-6 md:p-8 shadow-xl">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-[#F59E0B] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
                  FORMULARIO DE PROYECTO
                </p>
                <h2 className="text-xl font-bold text-[#0D1B17]">
                  {editingProject ? 'Actualizar proyecto' : 'Crear proyecto'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="admin-title" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                  NOMBRE DEL PROYECTO
                </label>
                <input id="admin-title"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded px-3 py-2 text-xs focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-client" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                    CLIENTE
                  </label>
                  <input id="admin-client"
                    type="text"
                    required
                    value={formData.client}
                    onChange={(e) =>
                      setFormData({ ...formData, client: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded px-3 py-2 text-xs focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
                <div>
                  <label htmlFor="admin-code" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                    CÓDIGO
                  </label>
                  <input id="admin-code"
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-location" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                  UBICACIÓN
                </label>
                <input id="admin-location"
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded px-3 py-2 text-xs focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-category" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                    TIPO DE OBRA
                  </label>
                  <select id="admin-category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as ServiceCategory,
                      })
                    }
                    className="w-full border border-gray-200 rounded px-3 py-2 text-xs bg-white focus:outline-none focus:border-[#F59E0B]"
                  >
                    <option value="Obras Civiles">Obras Civiles</option>
                    <option value="Estructuras Metálicas">
                      Estructuras Metálicas
                    </option>
                    <option value="Electricidad">Electricidad</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="admin-status" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                    ESTADO
                  </label>
                  <select id="admin-status"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as ProjectStatus,
                      })
                    }
                    className="w-full border border-gray-200 rounded px-3 py-2 text-xs bg-white focus:outline-none focus:border-[#F59E0B]"
                  >
                    {PROJECT_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="admin-progress" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                  PORCENTAJE DE AVANCE (%)
                </label>
                <input id="admin-progress"
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={formData.progress}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      progress: Number(e.target.value),
                    })
                  }
                  className="w-full border border-gray-200 rounded px-3 py-2 text-xs focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              <div>
                <label htmlFor="admin-description" className="block text-[9px] font-bold tracking-wider text-gray-500 uppercase mb-1">
                  DESCRIPCIÓN
                </label>
                <textarea id="admin-description"
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded p-3 text-xs focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    window.alert('Carga de fotografía simulada en este prototipo.')
                  }
                  className="border border-dashed border-gray-300 hover:border-[#F59E0B] rounded py-2 text-[11px] text-gray-600 flex items-center justify-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Agregar fotografía</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.alert('Carga de documento simulada en este prototipo.')
                  }
                  className="border border-dashed border-gray-300 hover:border-[#F59E0B] rounded py-2 text-[11px] text-gray-600 flex items-center justify-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Agregar documento</span>
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-gray-200 hover:bg-gray-50 text-gray-600 font-semibold text-xs px-4 py-2 rounded"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#F59E0B] hover:bg-[#D97706] text-[#0D1B17] font-semibold text-xs px-5 py-2 rounded"
                >
                  Guardar proyecto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};