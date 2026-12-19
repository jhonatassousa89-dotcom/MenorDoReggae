import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE, IMAGE_ASSETS } from '../data/seed';
import type { PageRoute } from '../types';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

const PILLARS = [
  {
    number: '01.',
    title: 'Identidade jamaicana autêntica',
    body: 'Nossas peças honram as raízes da música reggae e da estética rastafari com equilíbrio moderno: verde floresta, dourado quente, vermelho e preto sobre bases limpas e versáteis.',
  },
  {
    number: '02.',
    title: 'Tecidos de alta gramatura',
    body: 'Trabalhamos com algodão penteado 240g, moletom três cabos 360g e ripstop resistente. São roupas pensadas para manter cor, forma e conforto após muitas lavagens.',
  },
  {
    number: '03.',
    title: 'Atendimento próximo e envio nacional',
    body: 'Atendemos diretamente pelo WhatsApp para tirar dúvidas de medidas, acompanhar seu pedido e garantir uma experiência segura do carrinho até a entrega na sua porta.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      <section className="bg-[#0E110F] text-white">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-[#E5B526] mb-3">
              Sobre a loja
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              MENORDOREGGAE STORE: moda feita para quem sente o som no peito
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-[#C7CECA] max-w-xl">
              Nascemos com um propósito direto: oferecer roupas reggae, moda
              jamaicana e estilo rastafari com acabamento de streetwear
              profissional. Sem exageros visuais — apenas presença, história e
              peças que você veste com orgulho em qualquer lugar.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-2 bg-[#14633B] hover:bg-[#0E4A2B] text-white px-6 py-3 text-sm font-semibold transition-colors cursor-pointer"
              >
                Ver coleção completa
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 border border-white/30 hover:border-[#E5B526] text-white px-6 py-3 text-sm font-medium transition-colors cursor-pointer"
              >
                Falar com a equipe
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden border border-[#2C332F]">
            <SafeImage
              src={HERO_IMAGE}
              alt="Equipe e coleção MENORDOREGGAE STORE"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PILLARS.map((pillar) => (
            <div key={pillar.number} className="pt-6 border-t border-[#111412]">
              <span className="font-mono text-xs font-semibold text-[#14633B]">
                {pillar.number}
              </span>
              <h2 className="mt-2 font-display text-xl font-bold text-[#111412]">
                {pillar.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4A4E4B]">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#F2F1EC] border border-[#E3E1D8] p-6 sm:p-10">
          <div className="lg:col-span-5 aspect-[4/3] overflow-hidden bg-white border border-[#E3E1D8]">
            <SafeImage
              src={IMAGE_ASSETS.accessories}
              alt="Acessórios artesanais da MENORDOREGGAE STORE"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#111412]">
              Vista a cultura, viva o reggae
            </h2>
            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#4A4E4B] max-w-2xl">
              Enviamos para todos os estados do Brasil com código de rastreio,
              opção de pagamento rápido via Pix com 5% de desconto e
              parcelamento em até 6x sem juros no cartão de crédito. Qualquer
              dúvida sobre tamanhos ou trocas, nosso atendimento no WhatsApp
              está pronto para ajudar.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
