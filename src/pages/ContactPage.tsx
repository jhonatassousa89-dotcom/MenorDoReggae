import { useState } from 'react';
import { Clock, Instagram, Mail, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  STORE_EMAIL,
  STORE_INSTAGRAM,
} from '../lib/format';

export function ContactPage() {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Dúvida sobre tamanho ou produto');
  const [message, setMessage] = useState('');

  const fullText = [
    `Salve! ${name.trim() ? `Aqui é ${name.trim()}.` : ''}`,
    `Assunto: ${topic}`,
    message.trim() || 'Gostaria de atendimento pela loja virtual MENORDOREGGAE STORE.',
  ]
    .filter(Boolean)
    .join('\n');

  const waLink = buildWhatsAppUrl(fullText);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-medium text-[#616662] mb-1">
          Atendimento direto
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111412]">
          Fale conosco pelo WhatsApp
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#4A4E4B]">
          Precisa confirmar medidas, consultar prazos de entrega ou tirar dúvidas
          sobre o seu pedido? Nossa equipe responde rápido pelo WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 bg-white border border-[#E3E1D8] p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#111412] mb-5">
            Enviar mensagem pronta
          </h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold text-[#111412] mb-1.5"
              >
                Seu nome
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: João Silva"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-topic"
                className="block text-xs font-semibold text-[#111412] mb-1.5"
              >
                Assunto
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
              >
                <option>Dúvida sobre tamanho ou produto</option>
                <option>Acompanhar pedido</option>
                <option>Troca ou devolução</option>
                <option>Pedido no atacado</option>
                <option>Outro assunto</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-msg"
                className="block text-xs font-semibold text-[#111412] mb-1.5"
              >
                Mensagem
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Escreva como podemos ajudar você..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none resize-y"
              />
            </div>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-[#14633B] hover:bg-[#0E4A2B] text-white px-6 py-3.5 text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Iniciar conversa no WhatsApp
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#F2F1EC] border border-[#E3E1D8] p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3.5">
              <MessageCircle className="w-5 h-5 text-[#14633B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#111412]">WhatsApp</h3>
                <p className="text-sm text-[#4A4E4B] font-mono tabular-nums mt-0.5">
                  (11) 99999-8888
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#14633B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#111412]">E-mail</h3>
                <p className="text-sm text-[#4A4E4B] mt-0.5">{STORE_EMAIL}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Instagram className="w-5 h-5 text-[#14633B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#111412]">Instagram</h3>
                <p className="text-sm text-[#4A4E4B] mt-0.5">{STORE_INSTAGRAM}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-[#14633B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#111412]">
                  Horário de atendimento
                </h3>
                <p className="text-sm text-[#4A4E4B] mt-0.5">
                  Segunda a Sábado, das 09h às 19h
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
