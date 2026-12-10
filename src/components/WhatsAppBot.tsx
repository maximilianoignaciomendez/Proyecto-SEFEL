import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  UserCheck,
  Sparkles,
  RotateCcw,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { useLeads } from '../context/LeadContext';

export const WhatsAppBot: React.FC = () => {
  const {
    isOpen,
    setIsOpen,
    messages,
    currentLead,
    botPaused,
    unreadCount,
    clearUnread,
    sendUserMessage,
    resetChat,
  } = useLeads();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      clearUnread();
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const textToSend = input;
    setInput('');
    await sendUserMessage(textToSend);
  };

  const quickPrompts = [
    'Necesito un radier industrial de 250 m2 en Talcahuano',
    'Cotizar galpón metálico de 15x30m en San Pedro',
    'Normalización de tableros eléctricos y TE1 en Coronel',
    '¿Cuánto cuesta una obra sin visita técnica?',
  ];

  // Construcción del enlace hacia WhatsApp oficial de SEFEL con el resumen recolectado por la IA
  const buildRealWhatsAppUrl = () => {
    const phone = '56984521930';
    const text = currentLead
      ? `Hola SEFEL, soy ${currentLead.nombre} (${currentLead.empresa}). Código Lead: ${currentLead.id}. Especialidad: ${currentLead.tipoObra}. Ubicación: ${currentLead.ubicacion}. Detalles técnicos entregados a la IA: ${
          currentLead.especificacionesTecnicas || currentLead.descripcionInicial
        }`
      : 'Hola SEFEL, deseo coordinar una visita técnica industrial.';
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {/* Ventana de Chat WhatsApp + IA */}
      {isOpen && (
        <div className="mb-3 w-[360px] sm:w-[400px] bg-[#EFEAE2] rounded-xl shadow-2xl border border-gray-300 overflow-hidden flex flex-col max-h-[580px]">
          {/* Cabecera estilo WhatsApp Business / SEFEL */}
          <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-full bg-[#F59E0B] text-[#0D1B17] flex items-center justify-center font-bold shrink-0">
                {botPaused ? (
                  <UserCheck className="w-5 h-5" />
                ) : (
                  <Bot className="w-5 h-5" />
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#075E54]" />
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-xs">SEFEL WhatsApp IA</span>
                  <span className="bg-white/20 text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase">
                    {botPaused ? 'Gerencia Humana' : 'Bot IA Activo'}
                  </span>
                </div>
                <span className="block text-[10px] text-emerald-100">
                  {botPaused
                    ? 'Bot en pausa · Atendido por Socio Gerente (HU-04)'
                    : 'Asistente Virtual Automatizado · N8N (RNF-07)'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                title="Reiniciar conversación de prueba"
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Cerrar ventana"
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Aviso ético obligatorio RNF-07 */}
          <div className="bg-[#FFF8E7] border-b border-amber-200 px-3.5 py-1.5 flex items-center gap-2 text-[10px] text-amber-900">
            <ShieldAlert className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            <span>
              <strong>Transparencia IA (RNF-07):</strong> Primer filtro atendido por un{' '}
              <strong>Asistente Virtual</strong> para recopilar detalles técnicos.
            </span>
          </div>

          {/* Cuerpo de mensajes */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 max-h-[340px]">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="bg-amber-100/90 border border-amber-300 text-amber-950 text-[10px] px-3 py-2 rounded-lg text-center font-medium leading-relaxed"
                  >
                    {msg.text}
                  </div>
                );
              }

              const isUser = msg.sender === 'user';
              const isManager = msg.sender === 'human_manager';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-2 text-xs shadow-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#DCF8C6] text-[#0D1B17] rounded-tr-none'
                        : isManager
                        ? 'bg-[#0D1B17] text-white rounded-tl-none border-l-4 border-[#F59E0B]'
                        : 'bg-white text-[#0D1B17] rounded-tl-none'
                    }`}
                  >
                    <span
                      className={`block text-[9px] font-bold mb-1 ${
                        isUser
                          ? 'text-emerald-800'
                          : isManager
                          ? 'text-[#F59E0B]'
                          : 'text-[#075E54]'
                      }`}
                    >
                      {msg.senderName}
                    </span>
                    <div>{msg.text}</div>
                    <span
                      className={`block text-[9px] text-right mt-1 ${
                        isManager ? 'text-gray-400' : 'text-gray-400'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Sugerencias rápidas si el bot sigue activo */}
          {!botPaused && messages.length <= 2 && (
            <div className="px-3 py-2 bg-[#E5DDD5] border-t border-gray-300/80">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-600 mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#075E54]" />
                Respuestas rápidas de prueba ("Llegar y hacer"):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendUserMessage(prompt)}
                    className="text-[10px] bg-white hover:bg-emerald-50 text-[#0D1B17] border border-gray-300 rounded-full px-2.5 py-1 transition-colors text-left truncate max-w-full"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Barra de Hand-Off (HU-04 / RF-05) cuando el bot se pausa o para probar intervención humana */}
          <div className="px-3 py-2 bg-gray-100 border-t border-gray-200 flex items-center justify-between gap-2 text-[10px]">
            {botPaused ? (
              <span className="text-gray-600 font-medium">
                Chat derivado a gerencia · el gerente responde por su canal
              </span>
            ) : (
              <span className="text-gray-500">
                Webhook N8N activo · Derivación automática
              </span>
            )}

            <a
              href={buildRealWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#075E54] hover:underline font-semibold inline-flex items-center gap-1 ml-auto"
            >
              <span>Abrir WhatsApp Web</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Input de mensaje */}
          <form
            onSubmit={handleSend}
            className="bg-[#F0F0F0] p-2.5 flex items-center gap-2 border-t border-gray-300"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                botPaused
                  ? 'Escribe un mensaje para el Gerente de SEFEL...'
                  : 'Especifica medidas, comuna o requerimiento técnico...'
              }
              className="flex-1 bg-white rounded-full px-3.5 py-2 text-xs text-[#0D1B17] focus:outline-none border border-gray-200 focus:border-[#075E54]"
            />
            <button
              type="submit"
              aria-label="Enviar mensaje"
              className="w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#1DA851] text-white flex items-center justify-center shrink-0 transition-colors shadow"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Botón Flotante Principal */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1DA851] text-white font-semibold px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all"
      >
        <div className="relative flex items-center justify-center">
          <MessageCircle className="w-5 h-5 fill-white" />
          {unreadCount > 0 && !isOpen && (
            <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#F59E0B] text-[#0D1B17] text-[10px] font-extrabold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="text-left leading-tight">
          <span className="block text-xs font-bold">WhatsApp IA</span>
          <span className="block text-[9px] text-emerald-50 font-medium">
            Asistente Virtual SEFEL
          </span>
        </div>
      </button>
    </div>
  );
};