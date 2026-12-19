import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import {
  calculateShippingOptions,
  formatBRL,
  FREE_SHIPPING_THRESHOLD,
  normalizeCep,
  PIX_DISCOUNT_RATE,
} from '../lib/format';
import type { CartItem, ShippingOption } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onCheckout: () => void;
  onExploreShop: () => void;
}

export function CartDrawer({
  open,
  items,
  subtotal,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onExploreShop,
}: CartDrawerProps) {
  const [cep, setCep] = useState('');
  const [shipping, setShipping] = useState<ShippingOption[] | null>(null);
  const [cepError, setCepError] = useState('');

  if (!open) return null;

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const pixTotal = subtotal * (1 - PIX_DISCOUNT_RATE);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    const opts = calculateShippingOptions(cep, subtotal);
    if (!opts) {
      setCepError('Informe um CEP válido com 8 dígitos.');
      setShipping(null);
      return;
    }
    setCepError('');
    setShipping(opts);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Carrinho de compras"
    >
      <div
        className="absolute inset-0 bg-[#0E110F]/55"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAFAF8] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E3E1D8] px-6 py-4 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#14633B]" />
            <h2 className="font-display text-lg font-bold text-[#111412]">
              Seu carrinho
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center border border-[#E3E1D8] hover:border-[#111412] cursor-pointer"
            aria-label="Fechar carrinho"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F2F1EC] border-b border-[#E3E1D8]">
            <p className="text-xs text-[#4A4E4B]">
              {remainingForFree === 0 ? (
                <span className="font-semibold text-[#14633B]">
                  Você ganhou frete grátis na entrega econômica (PAC).
                </span>
              ) : (
                <>
                  Faltam{' '}
                  <span className="font-mono font-semibold text-[#111412] tabular-nums">
                    {formatBRL(remainingForFree)}
                  </span>{' '}
                  para ganhar frete grátis.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full bg-[#DCD9CE] overflow-hidden">
              <div
                className="h-full bg-[#14633B] transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#9CA39F] mb-3" strokeWidth={1.5} />
              <p className="font-display text-lg font-semibold text-[#111412]">
                Seu carrinho está vazio
              </p>
              <p className="mt-2 text-sm text-[#616662] max-w-xs">
                Explore nossa coleção de camisetas, moletons, bonés, calças e
                acessórios reggae.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreShop();
                }}
                className="mt-6 px-6 py-3 bg-[#14633B] hover:bg-[#0E4A2B] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Ir para a loja
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <ul className="divide-y divide-[#E3E1D8]">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                    <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#F2F1EC] border border-[#E3E1D8]">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        style={item.imageFilter ? { filter: item.imageFilter } : undefined}
                      />
                    </div>
                    <div className="flex flex-1 flex-col min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#111412] leading-snug line-clamp-2">
                          {item.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          className="text-[#7B807C] hover:text-[#B92622] cursor-pointer p-0.5"
                          aria-label={`Remover ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#616662]">
                        Tam. {item.size} · {item.color}
                      </p>
                      <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#E3E1D8] bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#F2F1EC] cursor-pointer"
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#F2F1EC] cursor-pointer"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#111412] tabular-nums">
                          {formatBRL(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleCalc} className="pt-4 border-t border-[#E3E1D8]">
                <label
                  htmlFor="cart-cep"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#111412] mb-2"
                >
                  <Truck className="w-3.5 h-3.5 text-[#616662]" />
                  Simular frete
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-cep"
                    type="text"
                    inputMode="numeric"
                    value={cep}
                    onChange={(e) => setCep(normalizeCep(e.target.value))}
                    placeholder="00000-000"
                    className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 bg-[#111412] text-white text-xs font-semibold cursor-pointer hover:bg-[#14633B] transition-colors"
                  >
                    OK
                  </button>
                </div>
                {cepError && <p className="mt-1.5 text-xs text-[#B92622]">{cepError}</p>}
                {shipping && (
                  <div className="mt-2.5 space-y-1.5 text-xs">
                    {shipping.map((opt) => (
                      <div key={opt.id} className="flex items-center justify-between text-[#4A4E4B]">
                        <span>
                          {opt.label} · {opt.days}
                        </span>
                        <span className="font-mono font-semibold text-[#111412] tabular-nums">
                          {opt.price === 0 ? 'Grátis' : formatBRL(opt.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E3E1D8] bg-white px-6 py-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#4A4E4B]">Subtotal</span>
              <span className="font-mono text-lg font-bold text-[#111412] tabular-nums">
                {formatBRL(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#14633B] tabular-nums">
              {formatBRL(pixTotal)} no Pix (5% OFF) no fechamento
            </p>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 bg-[#14633B] hover:bg-[#0E4A2B] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Finalizar pedido
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
