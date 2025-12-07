import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Trash2 } from 'lucide-react';

const predefinedResponses = {
  greeting: "Hola! Soy el asistente virtual de Pedro IT Solutions. Puedo ayudarte con informacion sobre nuestros servicios, precios, soporte tecnico y mas. Como puedo ayudarte hoy?",
  services: "Ofrecemos los siguientes servicios:\n\n**Administracion de Servidores** - $299/mes\nGestion completa de servidores Windows y Linux.\n\n**Auditoria de Seguridad** - $1,500\nEvaluacion completa de tu infraestructura.\n\n**Consultoria IT** - $100/hora\nAsesoria estrategica para tu empresa.\n\n**Plan de Soporte Basico** - $199/mes\nSoporte mensual con horas incluidas.\n\n**Plan de Soporte Empresarial** - $499/mes\nSoporte ilimitado con SLA garantizado.",
  prices: "Nuestros precios varian segun el servicio:\n\n- Soporte Basico: $199/mes\n- Soporte Empresarial: $499/mes\n- Administracion de Servidores: $299/mes\n- Consultoria: $100/hora\n- Soporte Remoto: $50/hora\n- Visita Presencial: $75/hora\n\nTodos los planes incluyen soporte 24/7 para emergencias.",
  contact: "Puedes contactarnos de las siguientes formas:\n\n**Email:** pedro@pedroitsolutions.com\n**Telefono:** Disponible en horario laboral\n**Ubicacion:** Odessa, Texas\n\nTambien puedes crear un ticket de soporte directamente desde el portal.",
  ticket: "Para crear un ticket de soporte:\n\n1. Ve a la seccion 'Tickets' en el menu\n2. Haz clic en 'Nuevo Ticket'\n3. Describe tu problema con detalle\n4. Selecciona la prioridad\n5. Envia el ticket\n\nNuestro equipo respondera lo antes posible.",
  hours: "Nuestro horario de soporte es:\n\n**Lunes a Viernes:** 9:00 AM - 6:00 PM (CST)\n**Emergencias 24/7:** Para clientes con plan empresarial\n\nLos tickets son respondidos en un maximo de 24 horas habiles.",
  security: "Contamos con las siguientes certificaciones de seguridad:\n\n**HIPAA** - Cumplimiento para datos de salud\n**FedRAMP** - Estandares del gobierno federal\n**CJIS** - Seguridad para datos criminales\n\nTu informacion esta protegida con los mas altos estandares.",
  default: "Gracias por tu mensaje. Para asistencia especifica, te recomiendo:\n\n1. Crear un ticket de soporte para problemas tecnicos\n2. Revisar la seccion de servicios para ver nuestras ofertas\n3. Contactarnos directamente para consultas urgentes\n\nHay algo mas en lo que pueda ayudarte?"
};

function getResponse(message) {
  const msg = message.toLowerCase();
  if (msg.match(/hola|buenos|saludos|hi|hello/)) return predefinedResponses.greeting;
  if (msg.match(/servicio|ofrece|plan|producto/)) return predefinedResponses.services;
  if (msg.match(/precio|costo|cuanto|tarifa|pago/)) return predefinedResponses.prices;
  if (msg.match(/contacto|email|telefono|ubicacion|direccion/)) return predefinedResponses.contact;
  if (msg.match(/ticket|soporte|ayuda|problema|reporte/)) return predefinedResponses.ticket;
  if (msg.match(/horario|hora|cuando|disponible|atencion/)) return predefinedResponses.hours;
  if (msg.match(/seguridad|hipaa|fedramp|cjis|certificacion|proteccion/)) return predefinedResponses.security;
  return predefinedResponses.default;
}

export default function Support() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('pedroit_chat_history');
    if (saved) {
      setMessages(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('pedroit_chat_history', JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = { role: 'user', content: input, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    
    setTimeout(() => {
      const response = getResponse(input);
      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date().toISOString() }]);
      setIsTyping(false);
    }, 1000);
  };

  const clearHistory = () => {
    setMessages([]);
    localStorage.removeItem('pedroit_chat_history');
  };

  const suggestedQuestions = [
    "Que servicios ofrecen?",
    "Cuales son los precios?",
    "Como abro un ticket?",
    "Tienen soporte 24/7?"
  ];

  return (
    <div className="animate-fade-in h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Soporte AI</h1>
          <p className="text-white/60 text-sm">Asistente virtual disponible 24/7</p>
        </div>
        <button
          onClick={clearHistory}
          className="px-3 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white/70 text-sm flex items-center gap-2 transition-all"
        >
          <Trash2 className="w-4 h-4" />
          Limpiar
        </button>
      </div>

      <div className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">En que puedo ayudarte?</h3>
              <p className="text-white/50 mb-6 max-w-md">Soy el asistente virtual de Pedro IT Solutions. Puedo responder preguntas sobre nuestros servicios, precios, y ayudarte con soporte basico.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {suggestedQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(q); }}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-sm text-white transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[70%] px-4 py-3 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-[#c62828] to-[#b71c1c] text-white'
                      : 'bg-white/10 border border-white/20 text-white'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap">{msg.content.replace(/\*\*(.*?)\*\*/g, '$1')}</p>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 bg-gradient-to-br from-[#c62828] to-[#b71c1c] rounded-lg flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                      <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                      <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Escribe tu mensaje..."
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-cyan-500/50 transition-all"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white transition-all"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
