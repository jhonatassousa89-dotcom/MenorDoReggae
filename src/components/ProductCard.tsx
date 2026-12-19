import { ShoppingBag } from 'lucide-react';
import { CATEGORY_LABELS, formatBRL, PIX_DISCOUNT_RATE } from '../lib/format';
import type { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onSelect: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, onSelect, onQuickAdd }: ProductCardProps) {
  const pixPrice = product.price * (1 - PIX_DISCOUNT_RATE);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col h-full bg-white border border-[#E3E1D8] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-14px_rgba(17,20,18,0.18)]">
      <button
        type="button"
        onClick={() => onSelect(product.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2F1EC] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14633B]"
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <SafeImage
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          style={product.imageFilter ? { filter: product.imageFilter } : undefined}
        />
        {product.tag && !outOfStock && (
          <span className="absolute top-3 left-3 bg-[#0E110F]/85 text-[#FAFAF8] px-2.5 py-1 text-[11px] font-medium tracking-wide">
            {product.tag}
          </span>
        )}
        {outOfStock && (
          <span className="absolute top-3 left-3 bg-[#B92622] text-white px-2.5 py-1 text-[11px] font-medium">
            Esgotado
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#616662] mb-2">
          <span>{CATEGORY_LABELS[product.category]}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate font-mono text-[11px]">{product.sku}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product.id)}
          className="text-left font-display text-[17px] font-semibold leading-snug text-[#111412] group-hover:text-[#14633B] transition-colors cursor-pointer"
        >
          {product.name}
        </button>

        <div className="mt-3 flex items-center gap-1.5" aria-label="Cores disponíveis">
          {product.colors.map((color) => (
            <span
              key={color.name}
              title={color.name}
              className="h-3.5 w-3.5 rounded-full border border-[#D4D1C7]"
              style={{ backgroundColor: color.hex }}
            />
          ))}
          <span className="ml-1 text-xs text-[#616662]">
            {product.sizes.join(' · ')}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-[#ECEAE3]">
          <div>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <div className="font-mono text-xs text-[#7B807C] line-through tabular-nums">
                {formatBRL(product.compareAtPrice)}
              </div>
            )}
            <div className="font-mono text-[16px] font-semibold text-[#111412] tabular-nums">
              {formatBRL(product.price)}
            </div>
            <div className="text-xs text-[#14633B] tabular-nums">
              {formatBRL(pixPrice)} no Pix
            </div>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#14633B] hover:bg-[#0E4A2B] disabled:bg-[#9CA39F] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14633B] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {outOfStock ? 'Indisponível' : 'Comprar'}
          </button>
        </div>
      </div>
    </article>
  );
}
