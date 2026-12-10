import React from 'react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0D1B17] text-white border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded bg-[#F59E0B] text-[#0D1B17] flex items-center justify-center">
                <Building2 className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div className="leading-none">
                <span className="block font-bold tracking-wider text-sm text-white">
                  SEFEL
                </span>
                <span className="block text-[8px] tracking-[0.18em] text-gray-400 uppercase mt-0.5">
                  SERVICIOS INDUSTRIALES
                </span>
              </div>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
              Soluciones industriales ejecutadas con rigor técnico, seguridad y compromiso.
            </p>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.2em] text-[#F59E0B] uppercase mb-4">
              CONTACTO
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>+56 9 8452 1930</li>
              <li>contacto@sefel.cl</li>
              <li>Concepción, Región del Biobío</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.2em] text-[#F59E0B] uppercase mb-4">
              PLATAFORMA
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <Link to="/carpeta-virtual" className="hover:text-white transition-colors">
                  Carpeta Virtual
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-white transition-colors">
                  Solicitar cotización
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-gray-400 hover:text-white transition-colors">
                  Acceso administración
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-4">
          <p>© 2025 SEFEL Servicios Industriales. Todos los derechos reservados.</p>
          <p>Obras Civiles · Estructuras Metálicas · Electricidad</p>
        </div>
      </div>
    </footer>
  );
};