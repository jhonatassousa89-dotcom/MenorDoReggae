import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE, IMAGE_ASSETS } from '../data/seed';
import { CATEGORY_LABELS } from '../lib/format';
import type { CategoryId, PageRoute, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  products: Product[];
  onNavigate: (route: PageRoute) => void;
  onSelectCategory: (category: CategoryId | 'todas') => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORY_SHOWCASE: { id: CategoryId; image: string; subtitle: string }[] = [
  { id: 'camisetas', image: IMAGE_ASSETS.tee, subtitle: 'Heavyweight 240g' },
  { id: 'moletons', image: IMAGE_ASSETS.hoodie, subtitle: 'Três cabos felpado' },
  { id: 'bones', image: IMAGE_ASSETS.cap, subtitle: 'Dad hat e five panel' },
  { id: 'calcas', image: IMAGE_ASSETS.pants, subtitle: 'Ripstop e sarja' },
  { id: 'acessorios', image: IMAGE_ASSETS.accessories, subtitle: 'Bags, colares e kits' },
];

export function HomePage({
  products,
  onNavigate,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
}: HomePageProps) {
  const featured = products.filter((p) => p.featured).slice(0, 6);

  return (
    <div>
      {/* 1. Promotional Campaign Hero */}
      <section className="relative bg-[#0E110F] overflow-hidden">
        <div className="relative min-h-[540px] lg:min-h-[620px] flex items-center">
          <SafeImage
            src={HERO_IMAGE}
            alt="Campanha MENORDOREGGAE STORE — moda reggae e streetwear jamaicano"
            className="absolute inset-0 h-full w-full object-cover object-[75%_25%]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0E110F]/92 via-[#0E110F]/68 to-[#0E110F]/15"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 py-20 sm:px-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-[#E5B526] mb-4">
                Coleção Kingston · Temporada 2026
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.06]"
                style={{
                  fontSize: 'clamp(2.35rem, 4.5vw, 3.85rem)',
                  textWrap: 'balance',
                }}
              >
                VISTA A CULTURA, VIVA O REGGAE!
              </h1>
              <p className="mt-5 text-[16px] leading-relaxed text-[#E3E7E4] max-w-md">
                Roupas reggae, moda jamaicana e estilo rastafari feitas com
                algodão encorpado, acabamento durável e identidade autêntica.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="inline-flex items-center gap-2 bg-[#14633B] hover:bg-[#0E4A2B] text-white px-6 py-3.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explorar Loja
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCategory('camisetas')}
                  className="inline-flex items-center gap-2 border border-white/35 hover:border-[#E5B526] text-white px-6 py-3.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Ver Camisetas
                </button>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#C7CECA]">
                <span>5% OFF no Pix</span>
                <span aria-hidden="true">·</span>
                <span>Até 6x sem juros</span>
                <span aria-hidden="true">·</span>
                <span>Frete grátis acima de R$ 299</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E3E1D8]">
          <div>
            <p className="text-xs font-medium text-[#616662] mb-1">
              Destaques da loja
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111412]">
              Peças em evidência
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14633B] hover:text-[#0E4A2B] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            Ver todos os produtos
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* 3. Categories Strip */}
      <section className="bg-[#F2F1EC] border-y border-[#E3E1D8]">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#616662] mb-1">
              Navegue por estilo
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111412]">
              Categorias da coleção
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {CATEGORY_SHOWCASE.map((item) => {
              const count = products.filter((p) => p.category === item.id).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCategory(item.id)}
                  className="group text-left bg-white border border-[#E3E1D8] hover:border-[#14633B] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECEAE3]">
                    <SafeImage
                      src={item.image}
                      alt={CATEGORY_LABELS[item.id]}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-semibold text-[#111412] group-hover:text-[#14633B] transition-colors">
                      {CATEGORY_LABELS[item.id]}
                    </h3>
                    <p className="mt-1 text-xs text-[#616662]">
                      {item.subtitle} · {count} {count === 1 ? 'peça' : 'peças'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Story / Brand Manifesto */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 bg-[#0E110F] text-white p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#E5B526] mb-3">
              Nossa essência
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Da cultura sound system direto para o seu guarda-roupa
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[#C7CECA] max-w-lg">
              A MENORDOREGGAE STORE nasceu da paixão pelo reggae de raiz, pela
              estética jamaicana e pelo respeito às cores verde, dourado,
              vermelho e preto. Cada peça é escolhida pela gramatura do tecido,
              durabilidade da costura e autenticidade do corte.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 border border-white/35 hover:border-[#E5B526] text-white px-5 py-3 text-sm font-semibold transition-colors cursor-pointer"
              >
                Conhecer a história da loja
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[300px] overflow-hidden bg-[#F2F1EC] border border-[#E3E1D8]">
            <SafeImage
              src={IMAGE_ASSETS.hoodie}
              alt="Moletom Kingston Roots verde floresta com detalhes tricolor"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
