import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type AuthStatus = 'loading' | 'in' | 'out' | 'error';

interface RequireAuthProps {
  children: React.ReactNode;
}

export const RequireAuth: React.FC<RequireAuthProps> = ({ children }) => {
  const [status, setStatus] = useState<AuthStatus>('loading');

  const checkSession = useCallback(async () => {
    setStatus('loading');

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Error al comprobar la sesión:', error.message);
        setStatus('error');
        return;
      }

      setStatus(data.session ? 'in' : 'out');
    } catch (error) {
      console.error('No se pudo comprobar la sesión:', error);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initializeSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!active) return;

        if (error) {
          console.error('Error al comprobar la sesión:', error.message);
          setStatus('error');
          return;
        }

        setStatus(data.session ? 'in' : 'out');
      } catch (error) {
        if (!active) return;

        console.error('No se pudo comprobar la sesión:', error);
        setStatus('error');
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setStatus(session ? 'in' : 'out');
      }
    });

    void initializeSession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">
        Verificando sesión...
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm text-red-600">
          No fue posible verificar tu sesión. Comprueba tu conexión e inténtalo nuevamente.
        </p>

        <button
          type="button"
          onClick={() => void checkSession()}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-800"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (status === 'out') {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};