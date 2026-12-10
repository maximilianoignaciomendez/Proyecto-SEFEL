import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Layers,
  CheckCircle2,
  Building2,
  Wrench,
  Zap,
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { ProjectCard } from '../components/ProjectCard';
import { ServiceCategory } from '../types';

interface HeroSlide {
  index: string;
  category: ServiceCategory;
  title: string;
  description: string;
  buttonText: string;
  image: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    index: '01 / 03',
    category: 'Obras Civiles',
    title: 'Obras Civiles',
    description:
      'Fundaciones, radieres, ampliaciones y soluciones constructivas para entornos productivos. Conoce trabajos ejecutados por SEFEL en esta especialidad.',
    buttonText: 'Ver proyectos de Obras Civiles',
    image:
      'https://static.vecteezy.com/system/resources/previews/006/715/161/non_2x/rear-view-of-a-senior-asian-male-engineer-wearing-safety-shirt-and-helmet-inspecting-civil-works-the-chief-construction-engineer-controls-the-excavator-free-photo.jpg',
  },
  {
    index: '02 / 03',
    category: 'Estructuras Metálicas',
    title: 'Estructuras Metálicas',
    description:
      'Fabricación, montaje, refuerzo y mantención de estructuras de alta exigencia. Conoce trabajos ejecutados por SEFEL en esta especialidad.',
    buttonText: 'Ver proyectos de Estructuras Metálicas',
    image:
      'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=1600&q=80',
  },
  {
    index: '03 / 03',
    category: 'Electricidad',
    title: 'Electricidad',
    description:
      'Instalaciones, canalizaciones, tableros y normalización eléctrica industrial. Conoce trabajos ejecutados por SEFEL en esta especialidad.',
    buttonText: 'Ver proyectos de Electricidad',
    image:
      'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1600&q=80',
  },
];

export const Home: React.FC = () => {
  const { projects } = useProjects();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeFilter, setActiveFilter] = useState<string>('Todos');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const slide = HERO_SLIDES[currentSlide];

  const filteredProjects =
    activeFilter === 'Todos'
      ? projects
      : projects.filter((p) => p.category === activeFilter);

  const capabilities = [
    {
      num: '01',
      title: 'Obras Civiles' as ServiceCategory,
      description:
        'Fundaciones, radieres, ampliaciones y soluciones constructivas para entornos productivos.',
      icon: Building2,
    },
    {
      num: '02',
      title: 'Estructuras Metálicas' as ServiceCategory,
      description:
        'Fabricación, montaje, refuerzo y mantención de estructuras de alta exigencia.',
      icon: Wrench,
    },
    {
      num: '03',
      title: 'Electricidad' as ServiceCategory,
      description:
        'Instalaciones, canalizaciones, tableros y normalización eléctrica industrial.',
      icon: Zap,
    },
  ];

  return (
    <div>
      {/* HERO SLIDER */}
      <section className="relative bg-[#0D1B17] text-white overflow-hidden">
        <div className="relative min-h-[540px] md:min-h-[600px] flex items-end">
          <img
            src={slide.image}
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1B17]/95 via-[#0D1B17]/75 to-[#0D1B17]/30" />

          {/* Flechas laterales */}
          <button
            onClick={prevSlide}
            aria-label="Anterior"
            className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full border border-white/25 bg-[#0D1B17]/60 text-white hover:bg-[#F59E0B] hover:text-[#0D1B17] hover:border-[#F59E0B] flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            onClick={nextSlide}
            aria-label="Siguiente"
            className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full border border-white/25 bg-[#0D1B17]/60 text-white hover:bg-[#F59E0B] hover:text-[#0D1B17] hover:border-[#F59E0B] flex items-center justify-center transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Contenido del slide */}
          <div className="relative z-10 max-w-6xl mx-auto w-full px-6 pb-12 pt-28 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-3">
                CONSTRUCCIÓN Y MANTENCIÓN INDUSTRIAL — {slide.index}
              </p>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
                {slide.title}
              </h1>
              <p className="text-sm md:text-base text-gray-200 leading-relaxed mb-7">
                {slide.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <Link
                  to={`/proyectos?categoria=${encodeURIComponent(slide.category)}`}
                  className="bg-[#F59E0B] hover:bg-[#D97706] text-[#0D1B17] font-semibold text-xs px-5 py-3 rounded inline-flex items-center gap-2 transition-colors"
                >
                  <span>{slide.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/contacto"
                  className="border border-white/30 bg-[#0D1B17]/40 hover:bg-white/10 text-white font-semibold text-xs px-5 py-3 rounded transition-colors"
                >
                  Solicitar visita técnica
                </Link>
              </div>

              {/* Indicadores */}
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-1 rounded-full transition-all ${
                      currentSlide === idx ? 'w-8 bg-[#F59E0B]' : 'w-4 bg-white/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Barra inferior de atributos */}
        <div className="bg-[#091310] border-t border-white/10 py-3.5 px-6">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-8 md:gap-16 text-xs text-gray-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
              <span>Seguridad en cada etapa</span>
            </div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#F59E0B]" />
              <span>Ejecución multidisciplinaria</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#F59E0B]" />
              <span>Trazabilidad para clientes</span>
            </div>
          </div>
        </div>
      </section>

      {/* CAPACIDADES */}
      <section className="bg-[#F7F5F0] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-2">
                CAPACIDADES
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0D1B17] leading-tight">
                Soluciones para
                <br />
                entornos exigentes.
              </h2>
            </div>
            <div className="md:text-right max-w-sm">
              <span className="block text-[11px] text-gray-400 font-mono mb-3">
                01 — 03
              </span>
              <p className="text-xs text-gray-600 leading-relaxed text-left md:text-right">
                Integramos planificación, ejecución y control para entregar obras seguras,
                eficientes y documentadas.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.num}
                  className="bg-white p-7 rounded border border-gray-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-9 h-9 rounded bg-[#F7F5F0] text-[#0D1B17] flex items-center justify-center">
                        <Icon className="w-4 h-4 text-[#F59E0B]" />
                      </div>
                      <span className="text-2xl font-bold text-gray-200">{cap.num}</span>
                    </div>

                    <h3 className="text-lg font-bold text-[#0D1B17] mb-2">
                      {cap.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed mb-6">
                      {cap.description}
                    </p>
                  </div>

                  <Link
                    to={`/proyectos?categoria=${encodeURIComponent(cap.title)}`}
                    className="text-xs font-semibold text-[#0D1B17] hover:text-[#F59E0B] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Explorar proyectos</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROYECTOS SELECCIONADOS */}
      <section className="bg-[#0D1B17] text-white py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
            <div>
              <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-2">
                PROYECTOS SELECCIONADOS
              </p>
              <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                Experiencia aplicada
                <br />
                en terreno.
              </h2>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2">
              <span className="text-[11px] text-gray-400">Portafolio</span>
              <Link
                to="/proyectos"
                className="border border-white/20 hover:bg-white/10 text-white text-xs font-semibold px-4 py-2 rounded inline-flex items-center gap-2 transition-colors"
              >
                <span>Ver todos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap gap-2 mb-8">
            {['Todos', 'Obras Civiles', 'Estructuras Metálicas', 'Electricidad'].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-3.5 py-1.5 rounded text-xs font-medium transition-colors ${
                    activeFilter === cat
                      ? 'bg-[#F59E0B] text-[#0D1B17] font-semibold'
                      : 'bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* BANNER CTA AMARILLO */}
      <section className="bg-[#F59E0B] py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#0D1B17]/75 mb-1">
              CONVERSEMOS DE TU PROYECTO
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-[#0D1B17]">
              ¿Tienes un desafío técnico?
            </h2>
          </div>

          <Link
            to="/contacto"
            className="bg-[#0D1B17] hover:bg-[#162923] text-white font-semibold text-xs px-6 py-3.5 rounded inline-flex items-center gap-2 transition-colors"
          >
            <span>Coordinar visita técnica</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
};