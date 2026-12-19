import { MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  STORE_EMAIL,
  STORE_INSTAGRAM,
} from '../lib/format';
import type { CategoryId, PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onSelectCategory: (category: CategoryId | 'todas') => void;
}

const CATEGORIES: CategoryId[] = [
  'camisetas',
  'moletons',
  'bones',
  'calcas',
  'acessorios',
];

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  const waUrl = buildWhatsAppUrl(
    'Salve! Vim pelo site da MENORDOREGGAE STORE e gostaria de atendimento.',
  );

  return (
    <footer className="bg-[#0E110F] text-[#FAFAF8]">
      <div className="rasta-ribbon h-[3px] w-full" aria-hidden="true" />
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-xl font-bold tracking-tight text-white">
              MENORDOREGGAE STORE
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#B5BCB8] max-w-xs">
              Vista a cultura, viva o reggae. Moda streetwear jamaicana e estilo
              rastafari com peças encorpadas e entrega para todo o Brasil.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 border border-[#2C332F] hover:border-[#E5B526] text-white px-4 py-2.5 text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#E5B526]" />
              Atendimento no WhatsApp
            </a>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Categorias
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B5BCB8]">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="hover:text-[#E5B526] transition-colors cursor-pointer"
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Institucional
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B5BCB8]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#E5B526] transition-colors cursor-pointer"
                >
                  Todos os produtos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#E5B526] transition-colors cursor-pointer"
                >
                  Sobre a loja
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="hover:text-[#E5B526] transition-colors cursor-pointer"
                >
                  Minha conta e pedidos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#E5B526] transition-colors cursor-pointer"
                >
                  Fale conosco
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#E5B526] transition-colors cursor-pointer"
                >
                  Painel administrativo
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Atendimento e pagamento
            </h3>
            <div className="space-y-2 text-sm text-[#B5BCB8]">
              <p>{STORE_EMAIL}</p>
              <p>Instagram: {STORE_INSTAGRAM}</p>
              <p>Seg. a Sáb. das 09h às 19h</p>
              <p className="pt-3 text-xs text-[#8D9590]">
                Aceitamos Pix (5% OFF) e cartão de crédito em até 6x sem juros.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#222825] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8D9590]">
          <p>© {new Date().getFullYear()} MENORDOREGGAE STORE. Todos os direitos reservados.</p>
          <p>São Paulo, Brasil · Envio nacional</p>
        </div>
      </div>
    </footer>
  );
}
