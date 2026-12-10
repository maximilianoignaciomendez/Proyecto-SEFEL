import React, { useState } from 'react';
import { MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

type FormState = {
  name: string;
  company: string;
  phone: string;
  email: string;
  category: string;
  location: string;
  description: string;
};

const EMPTY_FORM: FormState = {
  name: '',
  company: '',
  phone: '',
  email: '',
  category: '',
  location: '',
  description: '',
};

const PHONE_PATTERN = /^\+?[0-9\s]{8,20}$/;

const newLeadId = () =>
  `L-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const Contact: React.FC = () => {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // Notifica a gerencia por el webhook de N8N, si está configurado.
  // Un fallo aquí no se muestra al cliente: el lead ya quedó guardado.
  const notifyN8n = async (lead: Record<string, string>) => {
    const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
    if (!webhookUrl) return;
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'nuevo_lead_formulario',
          source: 'formulario_web',
          timestamp: new Date().toISOString(),
          lead,
        }),
      });
    } catch (err) {
      console.error('No se pudo notificar a N8N:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!PHONE_PATTERN.test(form.phone.trim())) {
      setError('Ingrese un teléfono válido, por ejemplo +56 9 1234 5678.');
      return;
    }
    if (!form.category) {
      setError('Seleccione el tipo de obra.');
      return;
    }

    setSending(true);

    const id = newLeadId();
    const { error: insertError } = await supabase.from('leads').insert({
      id,
      name: form.name.trim(),
      company: form.company.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      service_category: form.category,
      location: form.location.trim(),
      initial_description: form.description.trim(),
    });

    setSending(false);

    if (insertError) {
      console.error('Error al guardar el lead:', insertError.message);
      setError('No pudimos enviar tu solicitud. Intenta nuevamente en unos minutos.');
      return;
    }

    await notifyN8n({
      id,
      nombre: form.name.trim(),
      empresa: form.company.trim(),
      telefono: form.phone.trim(),
      correo: form.email.trim(),
      tipoObra: form.category,
      ubicacion: form.location.trim(),
      descripcion: form.description.trim(),
    });

    setSubmitted(true);
    setForm(EMPTY_FORM);
  };

  const steps = [
    {
      num: '01',
      title: 'Completa tu solicitud',
      desc: 'Indica especialidad, ubicación y alcance general.',
    },
    {
      num: '02',
      title: 'Validación de factibilidad',
      desc: 'Revisamos requerimientos técnicos y operativos.',
    },
    {
      num: '03',
      title: 'Contacto de especialista',
      desc: 'Coordinamos visita o reunión técnica en menos de 24h.',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-64px)]">
      {/* Columna izquierda */}
      <div className="lg:col-span-5 bg-[#0D1B17] text-white p-10 md:p-16 flex flex-col justify-center">
        <div className="max-w-md mx-auto lg:mx-0">
          <p className="text-[#F59E0B] text-[10px] font-bold tracking-[0.2em] uppercase mb-3">
            EVALUACIÓN INICIAL
          </p>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
            Solicita una visita técnica.
          </h1>
          <p className="text-xs md:text-sm text-gray-300 leading-relaxed mb-10">
            Cuéntanos sobre tu necesidad. Nuestro equipo revisará los antecedentes antes
            de coordinar una inspección en terreno.
          </p>

          <div className="space-y-6">
            {steps.map((s) => (
              <div key={s.num} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded bg-white/5 border border-white/10 text-[#F59E0B] text-xs font-bold flex items-center justify-center shrink-0">
                  {s.num}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white mb-0.5">{s.title}</h3>
                  <p className="text-xs text-gray-400">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Columna derecha */}
      <div className="lg:col-span-7 bg-[#F7F5F0] p-8 md:p-16 flex items-center justify-center">
        <div className="bg-white p-8 md:p-10 rounded border border-gray-200 w-full max-w-xl">
          <p className="text-[#F59E0B] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
            FORMULARIO DE CONTACTO
          </p>
          <h2 className="text-2xl font-bold text-[#0D1B17] mb-6">
            Datos del requerimiento
          </h2>

          {submitted ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold mb-1">Solicitud enviada</h3>
              <p className="text-xs text-gray-600 mb-6">
                Nos pondremos en contacto contigo en menos de 24 horas.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold text-[#F59E0B] underline"
              >
                Enviar otra solicitud
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-1.5">
                    NOMBRE *
                  </label>
                  <input id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    placeholder="Nombre y apellido"
                    className="w-full border border-gray-200 rounded px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-company" className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-1.5">
                    EMPRESA *
                  </label>
                  <input id="contact-company"
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => update('company', e.target.value)}
                    placeholder="Nombre de la empresa"
                    className="w-full border border-gray-200 rounded px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-1.5">
                    TELÉFONO *
                  </label>
                  <input id="contact-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="+56 9 0000 0000"
                    className="w-full border border-gray-200 rounded px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-1.5">
                    CORREO ELECTRÓNICO *
                  </label>
                  <input id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    placeholder="nombre@empresa.cl"
                    className="w-full border border-gray-200 rounded px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-category" className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-1.5">
                  TIPO DE OBRA *
                </label>
                <select id="contact-category"
                  required
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  className="w-full border border-gray-200 rounded px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-[#F59E0B]"
                >
                  <option value="" disabled>
                    Seleccionar especialidad
                  </option>
                  <option value="Obras Civiles">Obras Civiles</option>
                  <option value="Estructuras Metálicas">Estructuras Metálicas</option>
                  <option value="Electricidad">Electricidad</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-location" className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-1.5">
                  COMUNA / UBICACIÓN *
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input id="contact-location"
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => update('location', e.target.value)}
                    placeholder="Concepción, Biobío"
                    className="w-full border border-gray-200 rounded pl-9 pr-3.5 py-2.5 text-xs focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-description" className="block text-[10px] font-bold tracking-wider text-gray-500 uppercase mb-1.5">
                  DESCRIPCIÓN DE LA NECESIDAD *
                </label>
                <textarea id="contact-description"
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  placeholder="Describe brevemente el trabajo, dimensiones o condiciones relevantes..."
                  className="w-full border border-gray-200 rounded p-3.5 text-xs focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              {error && <p className="text-xs text-red-600">{error}</p>}

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-[10px] text-gray-400 max-w-[230px]">
                  Al enviar aceptas ser contactado para coordinar la evaluación.
                </p>
                <button
                  type="submit"
                  disabled={sending}
                  className="bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-50 text-[#0D1B17] font-semibold text-xs px-6 py-3 rounded inline-flex items-center gap-2 transition-colors"
                >
                  <span>{sending ? 'Enviando...' : 'Enviar solicitud'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};