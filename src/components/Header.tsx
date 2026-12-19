import { useState } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import type { Customer, PageRoute } from '../types';

interface HeaderProps {
  route: PageRoute;
  cartCount: number;
  activeCustomer: Customer | null;
  onNavigate: (route: PageRoute) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Início' },
  { id: 'shop', label: 'Loja' },
  { id: 'about', label: 'Sobre' },
  { id: 'contact', label: 'Contato' },
  { id: 'admin', label: 'Admin' },
];

export function Header({
  route,
  cartCount,
  activeCustomer,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: PageRoute) => {
    onNavigate(target);
    setMobileOpen(false);
  };

  return (
    <>
      <div className="rasta-ribbon h-[3px] w-full" aria-hidden="true" />

      <div className="bg-[#0E110F] text-[#FAFAF8] text-xs">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-2 sm:px-8">
          <p className="truncate">
            Frete grátis acima de R$ 299 · 5% OFF no Pix · Envio para todo o Brasil
          </p>
          <button
            type="button"
            onClick={() => handleNav('account')}
            className="inline-flex items-center gap-1.5 text-[#E5B526] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            <span>{activeCustomer ? activeCustomer.name.split(' ')[0] : 'Minha Conta'}</span>
          </button>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E3E1D8]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#111412] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14633B]"
          >
            MENORDOREGGAE
          </button>

          {/* Zone 2: 5 single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4E4B]"
            aria-label="Navegação principal"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                route === item.id || (item.id === 'shop' && route === 'product');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14633B] ${
                    active
                      ? 'text-[#111412] font-semibold'
                      : 'hover:text-[#111412]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#14633B]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 bg-[#111412] hover:bg-[#14633B] text-white px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14633B]"
              aria-label={`Abrir carrinho com ${cartCount} itens`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Carrinho</span>
              <span className="font-mono tabular-nums text-[#E5B526]">
                ({cartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#111412] border border-[#E3E1D8] bg-white cursor-pointer"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="md:hidden border-t border-[#E3E1D8] bg-[#FAFAF8] px-5 py-4 flex flex-col gap-1"
            aria-label="Menu móvel"
          >
            {NAV_ITEMS.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between px-3 py-3 text-left text-sm font-medium border-b border-[#ECEAE3] cursor-pointer ${
                    active ? 'text-[#14633B] font-semibold' : 'text-[#111412]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('account')}
              className="flex items-center justify-between px-3 py-3 text-left text-sm font-medium text-[#111412] cursor-pointer"
            >
              {activeCustomer ? `Minha Conta (${activeCustomer.name.split(' ')[0]})` : 'Entrar / Cadastrar'}
            </button>
          </nav>
        )}
      </header>
    </>
  );
}
