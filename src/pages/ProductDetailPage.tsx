import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  calculateShippingOptions,
  CATEGORY_LABELS,
  formatBRL,
  normalizeCep,
  PIX_DISCOUNT_RATE,
} from '../lib/format';
import type { Product, ShippingOption } from '../types';
import { SafeImage } from '../components/SafeImage';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onSelectProduct: (id: string) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onBuyNow: (product: Product, size: string, color: string, quantity: number) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const [size, setSize] = useState(product.sizes[0] ?? 'Único');
  const [color, setColor] = useState(product.colors[0]?.name ?? 'Padrão');
  const [quantity, setQuantity] = useState(1);
  const [cep, setCep] = useState('');
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[] | null>(null);
  const [cepError, setCepError] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const pixPrice = product.price * (1 - PIX_DISCOUNT_RATE);
  const installment = product.price / 6;
  const outOfStock = product.stock <= 0;

  const handleCalculateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    const options = calculateShippingOptions(cep, product.price * quantity);
    if (!options) {
      setCepError('Digite um CEP válido com 8 números.');
      setShippingOptions(null);
      return;
    }
    setCepError('');
    setShippingOptions(options);
  };

  const handleAdd = () => {
    onAddToCart(product, size, color, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const waQuestionUrl = buildWhatsAppUrl(
    `Salve! Tenho uma dúvida sobre o produto ${product.name} (${product.sku}), tamanho ${size}, cor ${color}.`,
  );

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-12 pb-28 lg:pb-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#616662] hover:text-[#111412] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para a loja
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2F1EC] border border-[#E3E1D8]">
            <SafeImage
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
              style={product.imageFilter ? { filter: product.imageFilter } : undefined}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#616662]">
            <span>{product.material}</span>
            <span className="font-mono">SKU: {product.sku}</span>
          </div>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 text-xs text-[#616662] mb-2">
            <span>{CATEGORY_LABELS[product.category]}</span>
            {product.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#14633B] font-semibold">{product.tag}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111412] leading-tight">
            {product.name}
          </h1>

          <div className="mt-5 pb-5 border-b border-[#E3E1D8]">
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <p className="font-mono text-sm text-[#7B807C] line-through tabular-nums">
                {formatBRL(product.compareAtPrice)}
              </p>
            )}
            <p className="font-mono text-2xl font-bold text-[#111412] tabular-nums">
              {formatBRL(product.price)}
            </p>
            <p className="mt-1 text-sm text-[#14633B] font-medium tabular-nums">
              {formatBRL(pixPrice)} à vista no Pix (5% de desconto)
            </p>
            <p className="text-xs text-[#616662] mt-0.5 tabular-nums">
              ou em até 6x de {formatBRL(installment)} sem juros no cartão
            </p>
          </div>

          {/* Color Selector */}
          <div className="mt-6">
            <p className="text-xs font-semibold text-[#111412] mb-2.5">
              Cor: <span className="font-normal text-[#616662]">{color}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {product.colors.map((c) => {
                const active = color === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#111412] bg-[#F2F1EC] text-[#111412]'
                        : 'border-[#E3E1D8] bg-white text-[#4A4E4B] hover:border-[#111412]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-6">
            <p className="text-xs font-semibold text-[#111412] mb-2.5">
              Tamanho: <span className="font-normal text-[#616662]">{size}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {product.sizes.map((s) => {
                const active = size === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`min-w-[48px] h-10 px-3 text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#111412] text-white border-[#111412]'
                        : 'bg-white text-[#111412] border-[#E3E1D8] hover:border-[#111412]'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock & Quantity */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="inline-flex items-center border border-[#E3E1D8] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F2F1EC] cursor-pointer"
                aria-label="Diminuir quantidade"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-sm tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                }
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F2F1EC] cursor-pointer"
                aria-label="Aumentar quantidade"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <span
              className={`text-xs font-medium tabular-nums ${
                outOfStock
                  ? 'text-[#B92622]'
                  : product.stock <= 5
                    ? 'text-[#B92622]'
                    : 'text-[#616662]'
              }`}
            >
              {outOfStock
                ? 'Produto esgotado'
                : product.stock <= 5
                  ? `Últimas ${product.stock} unidades em estoque`
                  : `${product.stock} unidades em estoque`}
            </span>
          </div>

          {/* Purchase CTAs */}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onBuyNow(product, size, color, quantity)}
              className="w-full py-3.5 px-6 bg-[#14633B] hover:bg-[#0E4A2B] disabled:bg-[#9CA39F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {outOfStock ? 'Indisponível no momento' : 'Comprar agora'}
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className="w-full py-3.5 px-6 bg-white hover:bg-[#F2F1EC] border border-[#111412] disabled:border-[#CCC] disabled:text-[#888] text-[#111412] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4 text-[#14633B]" />
                  Adicionado ao carrinho
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  Adicionar ao carrinho
                </>
              )}
            </button>
          </div>

          {/* Shipping Calculator */}
          <form
            onSubmit={handleCalculateShipping}
            className="mt-8 pt-6 border-t border-[#E3E1D8]"
          >
            <label
              htmlFor="pdp-cep"
              className="flex items-center gap-2 text-xs font-semibold text-[#111412] mb-2.5"
            >
              <Truck className="w-4 h-4 text-[#616662]" />
              Calcular frete e prazo
            </label>
            <div className="flex gap-2">
              <input
                id="pdp-cep"
                type="text"
                inputMode="numeric"
                value={cep}
                onChange={(e) => setCep(normalizeCep(e.target.value))}
                placeholder="00000-000"
                className="flex-1 px-3 py-2.5 text-sm font-mono bg-white border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#111412] hover:bg-[#14633B] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Calcular
              </button>
            </div>
            {cepError && (
              <p className="mt-2 text-xs text-[#B92622]">{cepError}</p>
            )}
            {shippingOptions && (
              <div className="mt-3 divide-y divide-[#ECEAE3] border border-[#E3E1D8] bg-white">
                {shippingOptions.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#111412]">{opt.label}</p>
                      <p className="text-[#616662]">{opt.days}</p>
                    </div>
                    <span className="font-mono font-semibold text-[#111412] tabular-nums">
                      {opt.price === 0 ? 'Grátis' : formatBRL(opt.price)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </form>

          {/* Description */}
          <div className="mt-8 pt-6 border-t border-[#E3E1D8]">
            <h2 className="font-display text-sm font-semibold text-[#111412] mb-2">
              Sobre a peça
            </h2>
            <p className="text-sm leading-relaxed text-[#4A4E4B]">
              {product.description}
            </p>
            <a
              href={waQuestionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#14633B] hover:text-[#0E4A2B] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Tirar dúvidas sobre esta peça no WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E3E1D8]">
          <h2 className="font-display text-xl font-bold text-[#111412] mb-6">
            Você também pode curtir
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.slice(0, 3).map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectProduct(rel.id)}
                className="group text-left bg-white border border-[#E3E1D8] hover:border-[#14633B] transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2F1EC]">
                  <SafeImage
                    src={rel.image}
                    alt={rel.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    style={rel.imageFilter ? { filter: rel.imageFilter } : undefined}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#616662]">
                    {CATEGORY_LABELS[rel.category]}
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-[#111412] group-hover:text-[#14633B]">
                    {rel.name}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#111412]">
                    {formatBRL(rel.price)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky buy bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E3E1D8] px-4 py-3 flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-sm font-bold text-[#111412] tabular-nums">
            {formatBRL(product.price)}
          </p>
          <p className="text-[11px] text-[#14633B] tabular-nums">
            {formatBRL(pixPrice)} no Pix
          </p>
        </div>
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => onBuyNow(product, size, color, quantity)}
          className="px-6 py-2.5 bg-[#14633B] text-white text-xs font-semibold disabled:bg-[#9CA39F]"
        >
          {outOfStock ? 'Esgotado' : 'Comprar agora'}
        </button>
      </div>
    </div>
  );
}
