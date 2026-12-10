import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Wrench, Zap, ArrowRight } from 'lucide-react';
import { ServiceCategory } from '../types';

export const Services: React.FC = () => {
  const services = [
    {
      num: '01',
      title: 'Obras Civiles' as ServiceCategory,
      description:
        'Fundaciones, radieres, ampliaciones y soluciones constructivas para entornos productivos.',
      icon: Building2,
      bullets: [
        'Evaluación y planificación técnica',
        'Ejecución con foco en seguridad',
        'Control y documentación de avance',
      ],
    },
    {
      num: '02',
      title: 'Estructuras Metálicas' as ServiceCategory,
      description:
        'Fabricación, montaje, refuerzo y mantención de estructuras de alta exigencia.',
      icon: Wrench,
      bullets: [
        'Evaluación y planificación técnica',
        'Ejecución con foco en seguridad',
        'Control y documentación de avance',
      ],
    },
    {
      num: '03',
      title: 'Electricidad' as ServiceCategory,
      description:
        'Instalaciones, canalizaciones, tableros y normalización eléctrica industrial.',
      icon: Zap,
      bullets: [
        'Evaluación y planificación técnica',
        'Ejecución con foco en seguridad',
        'Control y documentación de avance',
      ],
    },
  ];

  return (
    <div>
      {/* Cabecera */}
      <section className="bg-[#0D1B17] text-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-3">
            SERVICIOS INDUSTRIALES
          </p>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-xl mb-4">
            Capacidad técnica para cada etapa.
          </h1>
          <p className="text-xs md:text-sm text-gray-300 max-w-lg">
            Soluciones coordinadas desde el diagnóstico hasta la entrega final.
          </p>
        </div>
      </section>

      {/* Lista de servicios */}
      <section className="bg-[#F7F5F0] py-16 px-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {services.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.num}
                className="bg-white p-8 md:p-10 rounded border border-gray-200 flex items-start justify-between gap-6"
              >
                <div className="max-w-xl">
                  <div className="w-9 h-9 rounded bg-[#F7F5F0] flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4 text-[#F59E0B]" />
                  </div>

                  <h2 className="text-xl md:text-2xl font-bold text-[#0D1B17] mb-2">
                    {srv.title}
                  </h2>
                  <p className="text-xs text-gray-600 mb-4 leading-relaxed">
                    {srv.description}
                  </p>

                  <ul className="space-y-2 mb-5">
                    {srv.bullets.map((b, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-gray-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={`/proyectos?categoria=${encodeURIComponent(srv.title)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D1B17] hover:text-[#F59E0B] transition-colors"
                  >
                    <span>Ver proyectos relacionados</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <span className="text-4xl md:text-6xl font-bold text-gray-200 select-none">
                  {srv.num}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};