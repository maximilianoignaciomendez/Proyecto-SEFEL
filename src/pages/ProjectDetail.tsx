import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Check, FileText, Lock } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { PROJECT_STAGES } from '../data/mockData';

export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { projects } = useProjects();

  const project = projects.find((p) => p.id === id || p.code === id);

  if (!project) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Proyecto no encontrado</h2>
        <Link
          to="/proyectos"
          className="text-xs font-semibold text-[#F59E0B] underline"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const currentStageIndex = PROJECT_STAGES.indexOf(project.status);

  // Configuración del círculo SVG
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (project.progress / 100) * circumference;

  const handleDocumentClick = () => {
    window.alert('Descarga simulada en este prototipo.');
  };

  return (
    <div className="bg-[#F7F5F0] py-10 px-6 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <Link
          to="/proyectos"
          className="inline-flex items-center gap-1.5 text-xs text-gray-600 hover:text-[#0D1B17] font-medium mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al catálogo</span>
        </Link>

        {/* Tarjeta principal del proyecto */}
        <div className="bg-white rounded border border-gray-200 overflow-hidden mb-8">
          <div className="bg-[#0D1B17] text-white p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-2">
                PROYECTO {project.code}
              </p>
              <h1 className="text-2xl md:text-4xl font-bold mb-2">
                {project.title}
              </h1>
              <p className="text-xs text-gray-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>{project.location}</span>
              </p>
            </div>

            {/* Indicador circular */}
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  stroke="#F59E0B"
                  strokeWidth="6"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                <span className="text-lg font-bold text-white">
                  {project.progress}%
                </span>
                <span className="text-[8px] tracking-widest text-gray-400 uppercase mt-0.5">
                  AVANCE
                </span>
              </div>
            </div>
          </div>

          {/* Metadatos */}
          <div className="p-6 grid grid-cols-2 md:grid-cols-5 gap-6 bg-white">
            <div>
              <span className="block text-[9px] font-bold tracking-wider text-gray-400 uppercase mb-1">
                CLIENTE
              </span>
              <span className="text-xs font-semibold text-[#0D1B17]">
                {project.client}
              </span>
            </div>
            <div>
              <span className="block text-[9px] font-bold tracking-wider text-gray-400 uppercase mb-1">
                ESPECIALIDAD
              </span>
              <span className="text-xs font-semibold text-[#0D1B17]">
                {project.category}
              </span>
            </div>
            <div>
              <span className="block text-[9px] font-bold tracking-wider text-gray-400 uppercase mb-1">
                ESTADO ACTUAL
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                {project.status}
              </span>
            </div>
            <div>
              <span className="block text-[9px] font-bold tracking-wider text-gray-400 uppercase mb-1">
                FECHA INICIO
              </span>
              <span className="text-xs font-semibold text-[#0D1B17]">
                {project.startDate}
              </span>
            </div>
            <div>
              <span className="block text-[9px] font-bold tracking-wider text-gray-400 uppercase mb-1">
                ENTREGA ESTIMADA
              </span>
              <span className="text-xs font-semibold text-[#0D1B17]">
                {project.endDate}
              </span>
            </div>
          </div>
        </div>

        {/* Línea de avance */}
        <div className="bg-white rounded border border-gray-200 p-8 mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[#F59E0B] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
                ETAPAS DE EJECUCIÓN
              </p>
              <h2 className="text-xl font-bold text-[#0D1B17]">Línea de avance</h2>
            </div>
            <span className="text-[11px] text-gray-400">Actualizado en terreno</span>
          </div>

          <div className="relative grid grid-cols-2 md:grid-cols-6 gap-4">
            {PROJECT_STAGES.map((stage, idx) => {
              const isCompleted = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;

              return (
                <div key={stage} className="relative flex flex-col items-center text-center">
                  {/* Línea conectora */}
                  {idx < PROJECT_STAGES.length - 1 && (
                    <div
                      className={`hidden md:block absolute top-4 left-1/2 w-full h-[2px] ${
                        idx < currentStageIndex ? 'bg-[#15803D]' : 'bg-gray-200'
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-2.5 ${
                      isCompleted
                        ? 'bg-[#15803D] text-white'
                        : isCurrent
                        ? 'bg-[#F59E0B] text-[#0D1B17] ring-4 ring-amber-100'
                        : 'bg-gray-100 text-gray-400 border border-gray-200'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : isCurrent ? (
                      <span className="w-2 h-2 rounded-full bg-[#0D1B17]" />
                    ) : (
                      idx + 1
                    )}
                  </div>

                  <span
                    className={`text-[11px] ${
                      isCurrent
                        ? 'font-bold text-[#0D1B17]'
                        : isCompleted
                        ? 'font-medium text-gray-700'
                        : 'text-gray-400'
                    }`}
                  >
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fotografías de avance */}
        <div className="mb-10">
          <p className="text-[#F59E0B] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
            REGISTRO VISUAL
          </p>
          <h2 className="text-xl font-bold text-[#0D1B17] mb-5">
            Fotografías de avance
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {project.photos.map((photo) => (
              <div
                key={photo.id}
                className="bg-white rounded border border-gray-200 overflow-hidden"
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  className="w-full h-64 object-cover"
                />
                <div className="p-4">
                  <span className="block text-[10px] text-gray-400 mb-0.5">
                    {photo.date}
                  </span>
                  <p className="text-xs font-semibold text-[#0D1B17]">
                    {photo.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Documentación */}
        <div>
          <p className="text-[#F59E0B] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
            ARCHIVOS DEL PROYECTO
          </p>
          <h2 className="text-xl font-bold text-[#0D1B17] mb-5">Documentación</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {project.documents.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={handleDocumentClick}
                className="bg-white p-4 rounded border border-gray-200 hover:border-[#F59E0B] flex items-center justify-between text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded bg-amber-50 text-[#F59E0B] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-[#0D1B17]">
                      {doc.name}
                    </span>
                    <span className="block text-[10px] text-gray-400">
                      {doc.type}
                    </span>
                  </div>
                </div>
                <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};