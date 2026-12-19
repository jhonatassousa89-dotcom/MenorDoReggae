import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { useStore } from './hooks/useStore';
import { buildWhatsAppUrl } from './lib/format';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import type { CategoryId, PageRoute, Product } from './types';

export default function App() {
  const store = useStore();
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'todas'>('todas');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route, selectedProductId]);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    if (next === 'shop') {
      setSelectedCategory('todas');
    }
  };

  const openCategory = (category: CategoryId | 'todas') => {
    setSelectedCategory(category);
    setRoute('shop');
  };

  const openProduct = (productId: string) => {
    setSelectedProductId(productId);
    setRoute('product');
  };

  const handleQuickAdd = (product: Product) => {
    if (product.stock <= 0) return;
    store.addToCart(
      product,
      product.sizes[0] ?? 'Único',
      product.colors[0]?.name ?? 'Padrão',
      1,
    );
    setCartOpen(true);
  };

  const handleBuyNow = (
    product: Product,
    size: string,
    color: string,
    quantity: number,
  ) => {
    store.addToCart(product, size, color, quantity);
    setCartOpen(false);
    setRoute('checkout');
  };

  const activeProduct =
    store.products.find((p) => p.id === selectedProductId) ?? null;

  const relatedProducts = activeProduct
    ? store.products.filter(
        (p) => p.id !== activeProduct.id && p.category === activeProduct.category,
      )
    : [];

  const floatingWaUrl = buildWhatsAppUrl(
    'Salve! Vim pela loja virtual MENORDOREGGAE STORE e preciso de atendimento.',
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#111412]">
      <Header
        route={route}
        cartCount={store.cartCount}
        activeCustomer={store.activeCustomer}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            products={store.products}
            onNavigate={navigate}
            onSelectCategory={openCategory}
            onSelectProduct={openProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route === 'shop' && (
          <ShopPage
            products={store.products}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={openProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route === 'product' && activeProduct && (
          <ProductDetailPage
            key={activeProduct.id}
            product={activeProduct}
            relatedProducts={relatedProducts}
            onBack={() => setRoute('shop')}
            onSelectProduct={openProduct}
            onAddToCart={store.addToCart}
            onBuyNow={handleBuyNow}
          />
        )}

        {route === 'product' && !activeProduct && (
          <div className="mx-auto max-w-xl px-5 py-20 text-center">
            <h1 className="font-display text-2xl font-bold">Produto não encontrado</h1>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="mt-6 px-6 py-3 bg-[#14633B] text-white text-sm font-semibold cursor-pointer"
            >
              Voltar para a loja
            </button>
          </div>
        )}

        {route === 'checkout' && (
          <CheckoutPage
            items={store.cart}
            subtotal={store.cartSubtotal}
            activeCustomer={store.activeCustomer}
            onPlaceOrder={store.placeOrder}
            onBackToShop={() => navigate('shop')}
          />
        )}

        {route === 'about' && <AboutPage onNavigate={navigate} />}

        {route === 'contact' && <ContactPage />}

        {route === 'account' && (
          <AccountPage
            activeCustomer={store.activeCustomer}
            orders={store.orders}
            onRegister={store.registerCustomer}
            onLogin={store.loginCustomer}
            onLogout={store.logoutCustomer}
            onUpdateProfile={store.updateCustomerProfile}
          />
        )}

        {route === 'admin' && (
          <AdminPage
            products={store.products}
            orders={store.orders}
            customers={store.customers}
            isAuthenticated={store.isAdminAuthenticated}
            onSetAuthenticated={store.setIsAdminAuthenticated}
            onAddProduct={store.addProduct}
            onUpdateProduct={store.updateProduct}
            onDeleteProduct={store.deleteProduct}
            onUpdateOrderStatus={store.updateOrderStatus}
          />
        )}
      </main>

      <Footer onNavigate={navigate} onSelectCategory={openCategory} />

      <CartDrawer
        open={cartOpen}
        items={store.cart}
        subtotal={store.cartSubtotal}
        onClose={() => setCartOpen(false)}
        onUpdateQty={store.updateCartQty}
        onRemove={store.removeFromCart}
        onCheckout={() => {
          setCartOpen(false);
          setRoute('checkout');
        }}
        onExploreShop={() => navigate('shop')}
      />

      {route !== 'product' && (
        <a
          href={floatingWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Atendimento pelo WhatsApp"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 bg-[#14633B] hover:bg-[#0E4A2B] text-white px-4 py-3 shadow-lg transition-transform duration-150 hover:-translate-y-0.5 text-xs font-semibold"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
