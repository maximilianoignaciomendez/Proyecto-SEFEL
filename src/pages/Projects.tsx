import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProjects } from '../context/ProjectContext';
import { ProjectCard } from '../components/ProjectCard';

export const Projects: React.FC = () => {
  const { projects, error, reload } = useProjects();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('categoria') || 'Todos';
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);

  useEffect(() => {
    setSelectedCategory(searchParams.get('categoria') || 'Todos');
  }, [searchParams]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'Todos') {
      setSearchParams({});
    } else {
      setSearchParams({ categoria: cat });
    }
  };

  const filteredProjects =
    selectedCategory === 'Todos'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const categories = ['Todos', 'Obras Civiles', 'Estructuras Metálicas', 'Electricidad'];

  return (
    <div>
      {/* Cabecera */}
      <section className="bg-[#0D1B17] text-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-3">
            PORTAFOLIO
          </p>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-xl mb-4">
            Obras que respaldan nuestra experiencia.
          </h1>
          <p className="text-xs md:text-sm text-gray-300 max-w-lg leading-relaxed">
            Una selección de proyectos ejecutados para sectores productivos de la zona
            centro-sur.
          </p>
        </div>
      </section>

      {/* Catálogo */}
      <section className="bg-[#F7F5F0] py-14 px-6 min-h-[420px]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#0D1B17] text-white font-semibold'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded border border-red-200 bg-red-50 px-4 py-3"
            >
              <p className="text-xs text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => void reload()}
                className="text-xs font-semibold text-red-700 underline"
              >
                Reintentar
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};