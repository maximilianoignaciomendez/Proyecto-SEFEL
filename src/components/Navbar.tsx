import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Building2, ArrowRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const navItems = [
    { label: 'Inicio', to: '/' },
    { label: 'Servicios', to: '/servicios' },
    { label: 'Proyectos', to: '/proyectos' },
    { label: 'Carpeta Virtual', to: '/carpeta-virtual' },
    { label: 'Contacto', to: '/contacto' },
  ];

  return (
    <header className="bg-[#0D1B17] text-white border-b border-white/10 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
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

        <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `py-1 transition-colors ${
                  isActive
                    ? 'text-white border-b-2 border-[#F59E0B]'
                    : 'text-gray-300 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/contacto"
          className="bg-[#F59E0B] hover:bg-[#D97706] text-[#0D1B17] font-semibold text-xs px-4 py-2.5 rounded inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Solicitar visita técnica</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </header>
  );
};