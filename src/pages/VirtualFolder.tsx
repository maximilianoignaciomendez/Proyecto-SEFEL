import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const VirtualFolder: React.FC = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const { projects, getProjectByCode } = useProjects();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = getProjectByCode(code);
    if (found) {
      setError('');
      navigate(`/proyectos/${found.id}`);
    } else {
      setError('Código no encontrado. Verifica e intenta nuevamente.');
    }
  };

  return (
    <section className="bg-[#0D1B17] text-white min-h-[calc(100vh-64px)] flex items-center py-16 px-6">
      <div className="max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-3">
            CARPETA VIRTUAL
          </p>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
            Consulta el estado de tu proyecto.
          </h1>
          <p className="text-xs md:text-sm text-gray-300 leading-relaxed mb-8 max-w-md">
            Accede a avances, fotografías y documentación técnica de manera segura.
          </p>

          <div className="border-l-2 border-[#F59E0B] pl-4 py-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white mb-1">
              <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Acceso con código</span>
            </div>
            <p className="text-xs text-gray-400">
              Tu código es proporcionado por SEFEL al iniciar el proyecto. Ejemplo:
              SEFEL-2025-01
            </p>
          </div>
        </div>

        <div>
          <div className="bg-white text-[#0D1B17] p-8 rounded border border-gray-200 max-w-md md:ml-auto">
            <p className="text-[#F59E0B] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
              SEGUIMIENTO EN LÍNEA
            </p>
            <h2 className="text-2xl font-bold mb-1">Ingresa tu código</h2>
            <p className="text-xs text-gray-500 mb-6">
              Encuéntralo en tu orden de trabajo o correo de bienvenida.
            </p>

            <form onSubmit={handleSubmit} className="mb-6">
              <label className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-2">
                CÓDIGO DE SEGUIMIENTO
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="SEFEL-2025-01"
                  className="flex-1 border border-gray-200 rounded px-3.5 py-2.5 text-xs font-mono uppercase focus:outline-none focus:border-[#F59E0B]"
                />
                <button
                  type="submit"
                  className="bg-[#F59E0B] hover:bg-[#D97706] text-[#0D1B17] px-4 py-2.5 rounded font-bold flex items-center justify-center transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
            </form>

          </div>
        </div>
      </div>
    </section>
  );
};