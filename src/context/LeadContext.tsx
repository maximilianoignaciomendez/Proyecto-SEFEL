import React, { createContext, useContext, useRef, useState } from 'react';
import { ServiceCategory } from '../types';
import { supabase } from '../lib/supabase';

export interface LeadData {
  id: string;
  nombre: string;
  empresa: string;
  telefono: string;
  correo: string;
  tipoObra: ServiceCategory | '';
  ubicacion: string;
  descripcionInicial: string;
  especificacionesTecnicas?: string;
  gerenteAsignado: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user' | 'human_manager' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
}

interface LeadContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  messages: ChatMessage[];
  currentLead: LeadData | null;
  botPaused: boolean;
  unreadCount: number;
  clearUnread: () => void;
  registerLeadFromForm: (lead: Omit<LeadData, 'id' | 'gerenteAsignado' | 'createdAt'>) => Promise<void>;
  sendUserMessage: (text: string) => Promise<void>;
  takeOverAsManager: () => void;
  sendManagerMessage: (text: string) => void;
  resetChat: () => void;
}

const LeadContext = createContext<LeadContextType | undefined>(undefined);

const getTimeString = () => {
  const now = new Date();
  return now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
};

export const getAssignedManager = (category: ServiceCategory | ''): string => {
  if (category === 'Obras Civiles') {
    return 'Socio Gerente — División Obras Civiles';
  }
  if (category === 'Estructuras Metálicas' || category === 'Electricidad') {
    return 'Socio Gerente — División Mecánica, Estructuras y Electricidad';
  }
  return 'Gerencia Técnica SEFEL';
};

const INITIAL_GREETING: ChatMessage = {
  id: 'msg-init-1',
  sender: 'ai',
  senderName: 'Asistente Virtual IA · SEFEL',
  text: '🤖 ¡Hola! Soy el **Asistente Virtual con Inteligencia Artificial de SEFEL** (no un operador humano).\n\nEstoy aquí para ayudarte a detallar tu requerimiento de **Obras Civiles**, **Estructuras Metálicas** o **Electricidad Industrial** antes de coordinar una visita técnica en terreno con nuestra gerencia.\n\n¿En qué especialidad necesitas apoyo hoy o qué trabajo requieres ejecutar?',
  timestamp: getTimeString(),
};

const newLeadId = () =>
  `LEAD-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// Busca un celular chileno (9 dígitos que empiezan en 9, con o sin +56) y lo normaliza a +569XXXXXXXX
const extractPhone = (text: string): string | null => {
  const match = text.match(/(?:\+?56\s?)?9(?:[\s-]?\d){8}/);
  if (!match) return null;
  const digits = match[0].replace(/\D/g, '');
  const local = digits.startsWith('56') ? digits.slice(2) : digits;
  return local.length === 9 && local.startsWith('9') ? `+56${local}` : null;
};

// Un lead creado por el bot tiene un teléfono provisorio ("+56 9"); uno real tiene al menos 9 dígitos
const hasRealPhone = (lead: LeadData | null): boolean =>
  !!lead && lead.telefono.replace(/\D/g, '').length >= 9;

// Busca un correo electrónico en el mensaje
const extractEmail = (text: string): string | null => {
  const match = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  return match ? match[0].toLowerCase() : null;
};

// Un lead tiene forma de contacto si trae un celular real o un correo que no sea el provisorio del bot
const hasContact = (lead: LeadData | null): boolean =>
  !!lead &&
  (hasRealPhone(lead) ||
    (lead.correo.includes('@') && lead.correo !== 'pendiente@cliente.cl'));

// Enlace directo para abrir la conversación en WhatsApp desde el aviso
const buildWhatsAppLink = (phone?: string): string =>
  phone && hasRealPhone({ telefono: phone } as LeadData)
    ? `https://wa.me/${phone.replace(/\D/g, '')}`
    : '';

const handoffText = (category: ServiceCategory, manager: string) =>
  `✅ **Especificaciones técnicas registradas correctamente.**\n\n` +
  `He procesado tus detalles técnicos para el área de **${category}** y acabo de enviar la alerta prioritaria a gerencia (**${manager}**).\n\n` +
  `⏸️ **Transfiriendo a operador humano:** A partir de este momento **pauso mi intervención automática como IA** para que el socio gerente tome el control directo de este chat y coordine contigo el día y hora de la visita técnica en terreno.`;

// Convierte un LeadData de la aplicación a la forma de la tabla leads
const leadToRow = (lead: LeadData) => ({
  id: lead.id,
  name: lead.nombre,
  company: lead.empresa,
  phone: lead.telefono,
  email: lead.correo,
  service_category: lead.tipoObra || null,
  location: lead.ubicacion,
  initial_description: lead.descripcionInicial,
  technical_specs: lead.especificacionesTecnicas ?? null,
  assigned_manager: lead.gerenteAsignado,
  created_at: lead.createdAt,
});

export const LeadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [currentLead, setCurrentLead] = useState<LeadData | null>(null);
  const [botPaused, setBotPaused] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);

  // ID del lead ya guardado en Supabase. Mientras sea null, los mensajes
  // se acumulan en pendingRef y se guardan todos juntos al crear el lead.
  const leadIdRef = useRef<string | null>(null);
  const pendingRef = useRef<ChatMessage[]>([INITIAL_GREETING]);

  // Derivación en espera: el bot pidió el WhatsApp del cliente antes de pasar el chat al gerente
  const pendingHandoffRef = useRef<{ specs: string; category: ServiceCategory } | null>(null);

  const clearUnread = () => setUnreadCount(0);

  // Guarda un mensaje de la conversación en la tabla lead_messages
  const persistMessage = async (leadId: string, msg: ChatMessage) => {
    const { error } = await supabase.from('lead_messages').insert({
      lead_id: leadId,
      sender: msg.sender,
      sender_name: msg.senderName,
      text: msg.text,
    });
    if (error) {
      console.error('Error al guardar mensaje:', error.message);
    }
  };

  // Agrega un mensaje a la vista y lo guarda si el lead ya existe en la base de datos
  const addMessage = (msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
    if (leadIdRef.current) {
      void persistMessage(leadIdRef.current, msg);
    } else {
      pendingRef.current.push(msg);
    }
  };

  // Inserta el lead en la tabla leads y, si funciona, guarda los mensajes pendientes
  const createLeadRow = async (lead: LeadData): Promise<boolean> => {
    const { error } = await supabase.from('leads').insert(leadToRow(lead));
    if (error) {
      console.error('Error al guardar el lead:', error.message);
      return false;
    }
    leadIdRef.current = lead.id;
    const pending = pendingRef.current;
    pendingRef.current = [];
    for (const msg of pending) {
      await persistMessage(lead.id, msg);
    }
    return true;
  };

  // RF-03 y RNF-05: Envío de Payload JSON estándar hacia N8N
  const triggerN8nWebhook = async (event: string, payload: Record<string, unknown>) => {
    const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
    const body = JSON.stringify({
      event,
      source: 'SEFEL_WEB_PORTAL',
      timestamp: new Date().toISOString(),
      payload,
    });

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
        });
      } catch (err) {
        console.warn('Webhook N8N ejecutado en modo simulación local:', err);
      }
    } else {
      console.info('[N8N Webhook Payload JSON]:', JSON.parse(body));
    }
  };

  // HU-02 y HU-03: Registro desde el formulario web y disparo inmediato de WhatsApp IA
  const registerLeadFromForm = async (
    data: Omit<LeadData, 'id' | 'gerenteAsignado' | 'createdAt'>
  ) => {
    const gerenteAsignado = getAssignedManager(data.tipoObra);
    const newLead: LeadData = {
      ...data,
      id: newLeadId(),
      gerenteAsignado,
      createdAt: new Date().toISOString(),
    };

    const specificQuestions =
      data.tipoObra === 'Obras Civiles'
        ? '• Metros cuadrados ($m^2$) o dimensiones aproximadas del radier/fundación.\n• Estado actual del terreno y acceso para maquinaria.\n• Plazo estimado en que requieren iniciar la obra.'
        : data.tipoObra === 'Estructuras Metálicas'
        ? '• Dimensiones aproximadas (luz, altura, largo) de la nave o estructura.\n• Si requiere sólo fabricación, montaje o mantención estructural.\n• Condiciones de acceso en planta para maniobras.'
        : '• Potencia estimada, cantidad de tableros o metros de canalización.\n• Si requiere certificación TE1 o normalización bajo norma SEC.\n• Disponibilidad de ventanas operativas en planta para intervenir.';

    const welcomeLeadMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'ai',
      senderName: 'Asistente Virtual IA · SEFEL',
      text:
        `🤖 Hola **${data.nombre}**, te escribe el **Asistente Virtual con IA de SEFEL** (no soy un operador humano).\n\n` +
        `✅ **Estado: Solicitud recibida / en revisión** (ID: \`${newLead.id}\`).\n` +
        `Hemos registrado tu requerimiento de **${data.tipoObra}** para **${data.empresa}** en **${data.ubicacion}**.\n\n` +
        `Para que el **${gerenteAsignado}** revise tu caso con todos los antecedentes listos (*"llegar y hacer"*) antes de la visita técnica a terreno, ¿podrías precisarme por este medio los siguientes detalles técnicos?\n\n` +
        `${specificQuestions}`,
      timestamp: getTimeString(),
    };

    setCurrentLead(newLead);
    setBotPaused(false);

    // El saludo de bienvenida se guarda junto con el lead
    pendingRef.current = [welcomeLeadMsg];
    await createLeadRow(newLead);

    await triggerN8nWebhook('NEW_LEAD_REGISTERED', { ...newLead });

    setMessages([welcomeLeadMsg]);
    setIsOpen(true);
    setUnreadCount(0);
  };

  // Motor de respuesta IA (Soporta API Gemini opcional + Motor Técnico Contextual SEFEL)
  const generateAIResponse = async (userText: string): Promise<{
    reply: string;
    shouldHandOff: boolean;
    detectedCategory?: ServiceCategory;
  }> => {
    const lower = userText.toLowerCase();

    // Detectar especialidad si aún no existe en currentLead
    let detectedCategory: ServiceCategory | undefined = undefined;
    if (
      lower.includes('civil') ||
      lower.includes('radier') ||
      lower.includes('fundacion') ||
      lower.includes('hormigon') ||
      lower.includes('loza') ||
      lower.includes('piso')
    ) {
      detectedCategory = 'Obras Civiles';
    } else if (
      lower.includes('metal') ||
      lower.includes('galpon') ||
      lower.includes('galpón') ||
      lower.includes('estructura') ||
      lower.includes('soldadura') ||
      lower.includes('techo') ||
      lower.includes('nave')
    ) {
      detectedCategory = 'Estructuras Metálicas';
    } else if (
      lower.includes('electr') ||
      lower.includes('tablero') ||
      lower.includes('canalizacion') ||
      lower.includes('te1') ||
      lower.includes('corriente') ||
      lower.includes('iluminacion') ||
      lower.includes('fuerza')
    ) {
      detectedCategory = 'Electricidad';
    }

    // 1. Consulta sobre precios / cotizaciones automáticas (Regla de negocio del Informe)
    if (
      (lower.includes('precio') ||
        lower.includes('cuanto cuesta') ||
        lower.includes('cuánto cuesta') ||
        lower.includes('valor') ||
        lower.includes('presupuesto') ||
        lower.includes('cotizar')) &&
      userText.length < 65
    ) {
      return {
        reply:
          '🤖 Como **Asistente Virtual (IA)** te comento que en **SEFEL no emitimos presupuestos automáticos**, ya que cada obra industrial requiere levantar el **Análisis de Precios Unitarios (APU) en terreno** mediante una visita técnica previa.\n\n' +
          'Para agendar tu visita sin demoras (*"llegar y hacer"*), indícame por favor:\n' +
          '1. **Especialidad** (Obras Civiles, Estructuras Metálicas o Electricidad).\n' +
          '2. **Medidas aproximadas o alcance técnico** del trabajo.\n' +
          '3. **Comuna/ubicación** de la planta o terreno.',
        shouldHandOff: false,
        detectedCategory,
      };
    }

    // 2. Consulta sobre Carpeta Virtual / código de seguimiento (HU-05)
    if (lower.includes('codigo') || lower.includes('código') || lower.includes('carpeta') || lower.includes('sefel-2025')) {
      return {
        reply:
          '📂 Si eres un **cliente activo**, puedes revisar contratos, estados de avance y fotografías en la sección **Carpeta Virtual** del menú superior ingresando tu código único (por ejemplo: `SEFEL-2025-01`, `SEFEL-2025-02` o `SEFEL-2025-03`).\n\nSi deseas iniciar un **nuevo proyecto**, cuéntame qué especificaciones técnicas necesitas ejecutar.',
        shouldHandOff: false,
      };
    }

    // 3. Evaluar si el usuario ya está entregando especificaciones técnicas ("llegar y hacer" - HU-03 / HU-04)
    const hasNumbersOrUnits =
      /\d+/.test(userText) ||
      lower.includes('metros') ||
      lower.includes('m2') ||
      lower.includes('kva') ||
      lower.includes('tablero') ||
      lower.includes('galpón') ||
      lower.includes('galpon') ||
      lower.includes('radier') ||
      lower.includes('planta') ||
      lower.includes('concepcion') ||
      lower.includes('talcahuano') ||
      lower.includes('coronel') ||
      lower.includes('biobio') ||
      lower.includes('arauco');

    if (currentLead || (hasNumbersOrUnits && userText.trim().length >= 18)) {
      const categoryToUse =
        currentLead?.tipoObra || detectedCategory || 'Obras Civiles';
      const manager = getAssignedManager(categoryToUse);

      return {
        reply:
          `✅ **Especificaciones técnicas registradas correctamente.**\n\n` +
          `He procesado tus detalles técnicos para el área de **${categoryToUse}** y acabo de enviar la alerta prioritaria a gerencia (**${manager}**).\n\n` +
          `⏸️ **Transfiriendo a operador humano:** A partir de este momento **pauso mi intervención automática como IA** para que el socio gerente tome el control directo de este chat y coordine contigo el día y hora de la visita técnica en terreno.`,
        shouldHandOff: true,
        detectedCategory: categoryToUse,
      };
    }

    // 4. Si menciona una especialidad pero aún no da medidas/detalles
    if (detectedCategory) {
      const detailsPrompt =
        detectedCategory === 'Obras Civiles'
          ? '¿Cuántos $m^2$ aproximados tiene el área a intervenir, en qué comuna se ubica y qué uso tendrá la obra (radier industrial, fundación de máquina, ampliación)?'
          : detectedCategory === 'Estructuras Metálicas'
          ? '¿Cuáles son las dimensiones aproximadas de la estructura o galpón, en qué comuna está ubicada la planta y si requieren fabricación desde cero o mantención?'
          : '¿Qué tipo de intervención eléctrica requieren (tableros de fuerza, canalización industrial, normalización SEC/TE1) y en qué comuna del Biobío se encuentra la instalación?';

      return {
        reply:
          `🤖 Perfecto, he preseleccionado la especialidad de **${detectedCategory}**.\n\n` +
          `Para dejar tu solicitud lista en estado **"llegar y hacer"** antes de transferirte con el **${getAssignedManager(detectedCategory)}**, cuéntame por favor:\n\n` +
          `${detailsPrompt}`,
        shouldHandOff: false,
        detectedCategory,
      };
    }

    // 5. Si hay API Key de Gemini configurada en .env, consulta al modelo con el prompt de SEFEL
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `Eres el Asistente Virtual con IA de SEFEL Servicios Industriales (Concepción/Talcahuano, Región del Biobío). Reglas estrictas: 1) Preséntate siempre como IA (RNF-07). 2) No des presupuestos automáticos; explica que se requiere visita técnica en terreno. 3) Pide especificaciones técnicas exactas (medidas, especialidad: Obras Civiles, Estructuras Metálicas o Electricidad, y comuna) para derivar al gerente humano. Mensaje del cliente: "${userText}"`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        const data = await res.json();
        const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (aiText) {
          return { reply: aiText, shouldHandOff: false };
        }
      } catch (e) {
        console.warn('Usando motor IA local de respaldo:', e);
      }
    }

    // Respuesta guiada por defecto
    return {
      reply:
        '🤖 Entendido. Recuerda que soy el **Asistente Virtual con IA de SEFEL**.\n\n' +
        'Nuestro objetivo es recopilar los antecedentes exactos de tu requerimiento para que nuestro gerente especialista realice una visita técnica efectiva (*"llegar y hacer"*).\n\n' +
        'Por favor indícame en un mensaje:\n' +
        '• **Tipo de obra:** Obras Civiles, Estructuras Metálicas o Electricidad.\n' +
        '• **Detalle técnico:** Dimensiones aprox., problema a resolver o alcance.\n' +
        '• **Ubicación:** Comuna o sector industrial.',
      shouldHandOff: false,
    };
  };

  // HU-03, HU-04, RF-05, RF-10: Procesar respuesta del cliente y ejecutar Hand-off si corresponde
  const sendUserMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      senderName: currentLead?.nombre || 'Prospecto',
      text: text.trim(),
      timestamp: getTimeString(),
    };

    addMessage(userMsg);

    // Si el bot ya está en pausa porque el gerente tomó el control (HU-04 CA-01)
    if (botPaused) {
      await triggerN8nWebhook('CLIENT_MESSAGE_TO_HUMAN_MANAGER', {
        leadId: currentLead?.id || 'DIRECT_CHAT',
        text: text.trim(),
      });
      return;
    }

    // Envía una respuesta de la IA con un pequeño retraso y, si corresponde, ejecuta el hand-off
    const respond = (
      replyText: string,
      handoff?: { lead: LeadData | null; specs: string; manager: string }
    ) => {
      setTimeout(async () => {
        addMessage({
          id: `msg-ai-${Date.now()}`,
          sender: 'ai',
          senderName: 'Asistente Virtual IA · SEFEL',
          text: replyText,
          timestamp: getTimeString(),
        });

        if (!handoff) return;

        setBotPaused(true);
        // RF-10: Alerta al correo de gerencia y hand-off en N8N
        await triggerN8nWebhook('HANDOFF_TO_MANAGEMENT_ALERT_EMAIL', {
          lead: handoff.lead,
          technicalSpecs: handoff.specs,
          assignedManager: handoff.manager,
          alertEmail: 'contacto@sefel.cl',
          botStatus: 'PAUSED_HUMAN_TAKEOVER',
          whatsappLink: buildWhatsAppLink(handoff.lead?.telefono),
        });

        addMessage({
          id: `msg-sys-${Date.now() + 1}`,
          sender: 'system',
          senderName: 'Orquestador N8N · SEFEL',
          text: `🔔 Alerta enviada a contacto@sefel.cl (RF-10) · Bot de IA en pausa (HU-04) · Conversación asignada a: ${handoff.manager}.`,
          timestamp: getTimeString(),
        });
      }, 550);
    };

    // Segundo paso: el bot pidió contacto antes de derivar. No se deriva hasta tener WhatsApp o correo.
    const pending = pendingHandoffRef.current;
    if (pending) {
      const phone = extractPhone(text);
      const email = extractEmail(text);

      if (!phone && !email) {
        respond(
          '🤖 Para que el **gerente** pueda contactarte, necesito un número de **WhatsApp** (por ejemplo, **+56 9 1234 5678**) o tu **correo electrónico**.'
        );
        return;
      }

      pendingHandoffRef.current = null;
      let lead: LeadData | null = currentLead;
      if (lead) {
        lead = {
          ...lead,
          telefono: phone ?? 'No entregado',
          correo: email ?? 'No entregado',
        };
        setCurrentLead(lead);

        const changes: Record<string, string> = {};
        if (phone) changes.phone = phone;
        if (email) changes.email = email;
        const { error } = await supabase.from('leads').update(changes).eq('id', lead.id);
        if (error) console.error('Error al guardar el contacto del lead:', error.message);
      }

      const category = lead?.tipoObra || pending.category;
      const manager = getAssignedManager(category);
      respond(handoffText(category, manager), { lead, specs: pending.specs, manager });
      return;
    }

    const { reply, shouldHandOff, detectedCategory } = await generateAIResponse(text);

    // Lead vigente para la alerta: el recién creado en este mensaje, si existe.
    // Se captura aquí porque currentLead del closure aún no tiene el valor nuevo.
    let leadForAlert: LeadData | null = currentLead;

    if (detectedCategory && !currentLead) {
      const botLead: LeadData = {
        id: newLeadId(),
        nombre: 'Cliente Web WhatsApp',
        empresa: 'Por confirmar en terreno',
        telefono: '+56 9',
        correo: 'pendiente@cliente.cl',
        tipoObra: detectedCategory,
        ubicacion: 'Región del Biobío',
        descripcionInicial: text.trim(),
        especificacionesTecnicas: text.trim(),
        gerenteAsignado: getAssignedManager(detectedCategory),
        createdAt: new Date().toISOString(),
      };
      leadForAlert = botLead;
      setCurrentLead(botLead);
      await createLeadRow(botLead);
    } else if (currentLead) {
      leadForAlert = { ...currentLead, especificacionesTecnicas: text.trim() };
      setCurrentLead(leadForAlert);
    }

    if (!shouldHandOff) {
      respond(reply);
      return;
    }

    // Derivación: primero se necesita un WhatsApp de contacto, si el lead no lo tiene
    const category = leadForAlert?.tipoObra || detectedCategory || 'Obras Civiles';
    const manager = getAssignedManager(category);

    if (!hasContact(leadForAlert)) {
      pendingHandoffRef.current = { specs: text.trim(), category };
      respond(
        `✅ **Especificaciones técnicas recibidas** para el área de **${category}**.\n\n` +
          `Antes de transferirte con el **${manager}**, necesito un número de **WhatsApp** (por ejemplo, **+56 9 1234 5678**) o tu **correo electrónico**, para que pueda contactarte.`
      );
      return;
    }

    respond(reply, { lead: leadForAlert, specs: text.trim(), manager });
  };

  // Simulación del Gerente tomando la conversación en vivo (HU-04)
  const takeOverAsManager = () => {
    setBotPaused(true);
    const managerName = getAssignedManager(currentLead?.tipoObra || 'Obras Civiles');
    const managerGreeting: ChatMessage = {
      id: `msg-mgr-${Date.now()}`,
      sender: 'human_manager',
      senderName: managerName,
      text: `👷‍♂️ Hola ${
        currentLead?.nombre && currentLead.nombre !== 'Cliente Web WhatsApp'
          ? currentLead.nombre
          : 'buenas tardes'
      }, te habla el **${managerName}** de SEFEL. Ya revisé el resumen técnico que le entregaste a nuestra IA. ¿Te acomoda que agendemos la visita técnica en terreno para mañana a las 10:00 hrs?`,
      timestamp: getTimeString(),
    };
    addMessage(managerGreeting);
  };

  const sendManagerMessage = (text: string) => {
    if (!text.trim()) return;
    const managerName = getAssignedManager(currentLead?.tipoObra || 'Obras Civiles');
    const msg: ChatMessage = {
      id: `msg-mgr-${Date.now()}`,
      sender: 'human_manager',
      senderName: managerName,
      text: text.trim(),
      timestamp: getTimeString(),
    };
    addMessage(msg);
  };

  const resetChat = () => {
    setBotPaused(false);
    setCurrentLead(null);
    leadIdRef.current = null;
    const fresh: ChatMessage = {
      ...INITIAL_GREETING,
      id: `msg-init-${Date.now()}`,
      timestamp: getTimeString(),
    };
    pendingRef.current = [fresh];
    setMessages([fresh]);
  };

  return (
    <LeadContext.Provider
      value={{
        isOpen,
        setIsOpen,
        messages,
        currentLead,
        botPaused,
        unreadCount,
        clearUnread,
        registerLeadFromForm,
        sendUserMessage,
        takeOverAsManager,
        sendManagerMessage,
        resetChat,
      }}
    >
      {children}
    </LeadContext.Provider>
  );
};

export const useLeads = () => {
  const context = useContext(LeadContext);
  if (!context) {
    throw new Error('useLeads debe utilizarse dentro de un LeadProvider');
  }
  return context;
};