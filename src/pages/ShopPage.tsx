import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORY_LABELS } from '../lib/format';
import type { CategoryId, Product } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  products: Product[];
  selectedCategory: CategoryId | 'todas';
  onSelectCategory: (category: CategoryId | 'todas') => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORIES: (CategoryId | 'todas')[] = [
  'todas',
  'camisetas',
  'moletons',
  'bones',
  'calcas',
  'acessorios',
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export function ShopPage({
  products,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
}: ShopPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchCat =
        selectedCategory === 'todas' || product.category === selectedCategory;
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, selectedCategory, query, sort]);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="mb-10">
        <p className="text-xs font-medium text-[#616662] mb-1">
          Catálogo completo · {filtered.length}{' '}
          {filtered.length === 1 ? 'produto' : 'produtos'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111412]">
          {selectedCategory === 'todas'
            ? 'Todos os produtos'
            : CATEGORY_LABELS[selectedCategory]}
        </h1>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E3E1D8]">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          role="tablist"
          aria-label="Filtrar por categoria"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#111412] text-white border-[#111412]'
                    : 'bg-white text-[#4A4E4B] border-[#E3E1D8] hover:border-[#111412] hover:text-[#111412]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7B807C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar peças ou SKU..."
              aria-label="Buscar produtos"
              className="w-full sm:w-64 pl-9 pr-8 py-2 text-sm bg-white border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#616662] hover:text-[#111412] cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <SlidersHorizontal className="w-4 h-4 text-[#7B807C] absolute left-3 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Ordenar produtos"
              className="w-full sm:w-auto pl-9 pr-8 py-2 text-sm bg-white border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none cursor-pointer"
            >
              <option value="featured">Destaques</option>
              <option value="newest">Mais recentes</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E3E1D8] py-16 px-6 text-center">
          <p className="font-display text-lg font-semibold text-[#111412]">
            Nenhum produto encontrado
          </p>
          <p className="mt-2 text-sm text-[#616662]">
            Tente limpar a busca ou explorar outra categoria da coleção.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onSelectCategory('todas');
            }}
            className="mt-5 px-5 py-2.5 bg-[#14633B] text-white text-xs font-semibold hover:bg-[#0E4A2B] transition-colors cursor-pointer"
          >
            Mostrar toda a loja
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
}
