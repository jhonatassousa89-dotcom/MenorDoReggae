import { useMemo, useState } from 'react';
import {
  Edit3,
  Lock,
  LogOut,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../data/seed';
import {
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  formatBRL,
  formatDateBR,
} from '../lib/format';
import type {
  CategoryId,
  Customer,
  Order,
  OrderStatus,
  Product,
} from '../types';
import { SafeImage } from '../components/SafeImage';

interface AdminPageProps {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  isAuthenticated: boolean;
  onSetAuthenticated: (value: boolean) => void;
  onAddProduct: (data: Omit<Product, 'id' | 'createdAt'>) => void;
  onUpdateProduct: (id: string, patch: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
}

type AdminTab = 'overview' | 'products' | 'orders' | 'customers';

const ORDER_STATUSES: OrderStatus[] = [
  'Aguardando pagamento',
  'Pago',
  'Em separação',
  'Enviado',
  'Entregue',
  'Cancelado',
];

const IMAGE_PRESETS = [
  { label: 'Camiseta Leão', url: IMAGE_ASSETS.tee },
  { label: 'Moletom Roots', url: IMAGE_ASSETS.hoodie },
  { label: 'Boné Coroa', url: IMAGE_ASSETS.cap },
  { label: 'Calça Cargo', url: IMAGE_ASSETS.pants },
  { label: 'Acessórios', url: IMAGE_ASSETS.accessories },
];

const DEMO_ADMIN_EMAIL = 'admin@menordoreggae.com.br';
const DEMO_ADMIN_PIN = 'reggae2026';

export function AdminPage({
  products,
  orders,
  customers,
  isAuthenticated,
  onSetAuthenticated,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
}: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loginEmail, setLoginEmail] = useState(DEMO_ADMIN_EMAIL);
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Product modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryId>('camisetas');
  const [formPrice, setFormPrice] = useState('129.90');
  const [formStock, setFormStock] = useState('10');
  const [formMaterial, setFormMaterial] = useState('100% Algodão Heavyweight');
  const [formDesc, setFormDesc] = useState('');
  const [formImage, setFormImage] = useState(IMAGE_ASSETS.tee);
  const [formSizes, setFormSizes] = useState('P, M, G, GG');
  const [formColors, setFormColors] = useState('Preto:#141615, Verde:#14633B');
  const [formFeatured, setFormFeatured] = useState(false);

  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'Todos'>('Todos');

  const kpis = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelado');
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const lowStock = products.filter((p) => p.stock <= 5).length;
    return {
      revenue,
      orderCount: orders.length,
      productCount: products.length,
      lowStock,
    };
  }, [orders, products]);

  const filteredOrders = useMemo(
    () =>
      orderFilter === 'Todos'
        ? orders
        : orders.filter((o) => o.status === orderFilter),
    [orders, orderFilter],
  );

  if (!isAuthenticated) {
    const handleAdminLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (
        loginEmail.trim().toLowerCase() === DEMO_ADMIN_EMAIL &&
        loginPin.trim() === DEMO_ADMIN_PIN
      ) {
        setLoginError('');
        onSetAuthenticated(true);
      } else {
        setLoginError('Credenciais inválidas. Confira o acesso abaixo.');
      }
    };

    return (
      <div className="mx-auto max-w-md px-5 py-16 sm:px-8">
        <div className="bg-white border border-[#E3E1D8] p-7">
          <div className="flex items-center gap-2.5 text-[#14633B] mb-2">
            <Lock className="w-4 h-4" />
            <span className="text-xs font-semibold">Acesso restrito</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#111412]">
            Painel administrativo
          </h1>
          <p className="mt-2 text-sm text-[#616662]">
            Gerencie produtos, preços, tamanhos, cores, estoque e pedidos da loja.
          </p>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                Senha
              </label>
              <input
                type="password"
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                placeholder="Digite a senha do painel"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
              />
            </div>
            {loginError && <p className="text-xs text-[#B92622]">{loginError}</p>}
            <button
              type="submit"
              className="w-full py-3 bg-[#111412] hover:bg-[#14633B] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Entrar no painel
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#ECEAE3] text-xs text-[#616662] space-y-1">
            <p className="font-semibold text-[#111412]">Acesso de demonstração:</p>
            <p className="font-mono">{DEMO_ADMIN_EMAIL}</p>
            <p className="font-mono">Senha: {DEMO_ADMIN_PIN}</p>
          </div>
        </div>
      </div>
    );
  }

  const openNewProduct = () => {
    setEditingId(null);
    setFormName('');
    setFormSku(`MDR-${Math.floor(100 + Math.random() * 899)}`);
    setFormCategory('camisetas');
    setFormPrice('129.90');
    setFormStock('10');
    setFormMaterial('100% Algodão Heavyweight');
    setFormDesc('');
    setFormImage(IMAGE_ASSETS.tee);
    setFormSizes('P, M, G, GG');
    setFormColors('Preto:#141615, Verde:#14633B');
    setFormFeatured(false);
    setEditorOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormCategory(p.category);
    setFormPrice(String(p.price.toFixed(2)));
    setFormStock(String(p.stock));
    setFormMaterial(p.material);
    setFormDesc(p.description);
    setFormImage(p.image);
    setFormSizes(p.sizes.join(', '));
    setFormColors(p.colors.map((c) => `${c.name}:${c.hex}`).join(', '));
    setFormFeatured(p.featured);
    setEditorOpen(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const sizes = formSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = formColors
      .split(',')
      .map((part) => {
        const [name, hex] = part.split(':').map((x) => x.trim());
        return name ? { name, hex: hex || '#141615' } : null;
      })
      .filter((c): c is { name: string; hex: string } => c !== null);

    const payload = {
      sku: formSku.trim() || `MDR-${Date.now().toString().slice(-4)}`,
      name: formName.trim(),
      category: formCategory,
      price: Math.max(0, Number(formPrice.replace(',', '.')) || 0),
      stock: Math.max(0, Math.floor(Number(formStock) || 0)),
      material: formMaterial.trim() || '100% Algodão',
      description:
        formDesc.trim() ||
        'Peça exclusiva MENORDOREGGAE STORE com acabamento reforçado e identidade reggae.',
      image: formImage.trim() || IMAGE_ASSETS.tee,
      sizes: sizes.length > 0 ? sizes : ['Único'],
      colors: colors.length > 0 ? colors : [{ name: 'Preto', hex: '#141615' }],
      featured: formFeatured,
    };

    if (editingId) {
      onUpdateProduct(editingId, payload);
    } else {
      onAddProduct(payload);
    }
    setEditorOpen(false);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E3E1D8]">
        <div>
          <p className="text-xs font-medium text-[#616662] mb-1">
            Gestão da loja
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111412]">
            Painel administrativo
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-2 bg-[#14633B] hover:bg-[#0E4A2B] text-white px-4 py-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Novo produto
          </button>
          <button
            type="button"
            onClick={() => onSetAuthenticated(false)}
            className="inline-flex items-center gap-2 bg-white border border-[#E3E1D8] hover:border-[#111412] px-4 py-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex items-center gap-1 overflow-x-auto pb-1 mb-8"
        role="tablist"
      >
        {(
          [
            { id: 'overview', label: 'Visão geral' },
            { id: 'products', label: `Produtos e estoque (${products.length})` },
            { id: 'orders', label: `Pedidos (${orders.length})` },
            { id: 'customers', label: `Clientes (${customers.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#111412] text-white border-[#111412]'
                  : 'bg-white text-[#4A4E4B] border-[#E3E1D8] hover:border-[#111412]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && (
        <div className="space-y-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white border border-[#E3E1D8] p-5">
              <p className="text-xs text-[#616662]">Faturamento</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#111412] tabular-nums">
                {formatBRL(kpis.revenue)}
              </p>
            </div>
            <div className="bg-white border border-[#E3E1D8] p-5">
              <p className="text-xs text-[#616662]">Pedidos</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#111412] tabular-nums">
                {kpis.orderCount}
              </p>
            </div>
            <div className="bg-white border border-[#E3E1D8] p-5">
              <p className="text-xs text-[#616662]">Produtos ativos</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#111412] tabular-nums">
                {kpis.productCount}
              </p>
            </div>
            <div className="bg-white border border-[#E3E1D8] p-5">
              <p className="text-xs text-[#616662]">Estoque baixo (≤ 5)</p>
              <p
                className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                  kpis.lowStock > 0 ? 'text-[#B92622]' : 'text-[#14633B]'
                }`}
              >
                {kpis.lowStock}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white border border-[#E3E1D8] p-6">
              <h2 className="font-display text-base font-bold text-[#111412] mb-4">
                Últimos pedidos
              </h2>
              <div className="divide-y divide-[#ECEAE3]">
                {orders.slice(0, 5).map((o) => (
                  <div
                    key={o.id}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#111412]">
                        <span className="font-mono text-xs mr-2">{o.code}</span>
                        {o.customerName}
                      </p>
                      <p className="text-xs text-[#616662]">
                        {formatDateBR(o.createdAt)} · {o.status}
                      </p>
                    </div>
                    <span className="font-mono font-semibold tabular-nums text-[#111412]">
                      {formatBRL(o.total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E3E1D8] p-6">
              <h2 className="font-display text-base font-bold text-[#111412] mb-4">
                Atenção de estoque
              </h2>
              <div className="divide-y divide-[#ECEAE3]">
                {products
                  .slice()
                  .sort((a, b) => a.stock - b.stock)
                  .slice(0, 5)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="py-3 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#111412] truncate">{p.name}</p>
                        <p className="text-xs text-[#616662] font-mono">{p.sku}</p>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                          p.stock <= 5 ? 'text-[#B92622]' : 'text-[#4A4E4B]'
                        }`}
                      >
                        {p.stock} un.
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="bg-white border border-[#E3E1D8] overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="bg-[#F2F1EC] border-b border-[#E3E1D8] text-xs font-semibold text-[#4A4E4B]">
              <tr>
                <th className="py-3 px-4">Produto</th>
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4 text-right">Preço</th>
                <th className="py-3 px-4 text-center">Estoque</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAF8]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-10 shrink-0 overflow-hidden bg-[#F2F1EC] border border-[#E3E1D8]">
                        <SafeImage
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111412] truncate max-w-[260px]">
                          {p.name}
                        </p>
                        <p className="text-xs text-[#616662] font-mono">
                          {p.sku} · {p.sizes.join('/')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#4A4E4B]">
                    {CATEGORY_LABELS[p.category]}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                    {formatBRL(p.price)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="inline-flex items-center justify-center border border-[#E3E1D8] bg-white mx-auto w-full max-w-[116px]">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProduct(p.id, { stock: Math.max(0, p.stock - 1) })
                        }
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#F2F1EC] cursor-pointer"
                        aria-label="Reduzir estoque"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span
                        className={`flex-1 text-center font-mono text-xs font-semibold tabular-nums ${
                          p.stock <= 5 ? 'text-[#B92622]' : 'text-[#111412]'
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateProduct(p.id, { stock: p.stock + 1 })}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#F2F1EC] cursor-pointer"
                        aria-label="Aumentar estoque"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="p-2 border border-[#E3E1D8] hover:border-[#111412] text-[#111412] cursor-pointer"
                        aria-label={`Editar ${p.name}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(p.id)}
                        className="p-2 border border-[#E3E1D8] hover:border-[#B92622] hover:text-[#B92622] text-[#616662] cursor-pointer"
                        aria-label={`Excluir ${p.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['Todos', ...ORDER_STATUSES] as (OrderStatus | 'Todos')[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setOrderFilter(st)}
                className={`px-3.5 py-1.5 text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                  orderFilter === st
                    ? 'bg-[#14633B] text-white border-[#14633B]'
                    : 'bg-white text-[#4A4E4B] border-[#E3E1D8] hover:border-[#111412]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const waCustomerUrl = buildWhatsAppUrl(
                `Salve ${order.customerName.split(' ')[0]}! Atualização do seu pedido ${order.code} na MENORDOREGGAE STORE: status "${order.status}".`,
              );
              return (
                <div
                  key={order.id}
                  className="bg-white border border-[#E3E1D8] p-5 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ECEAE3]">
                    <div>
                      <p className="text-sm font-bold text-[#111412]">
                        <span className="font-mono mr-2">{order.code}</span>
                        {order.customerName}
                      </p>
                      <p className="text-xs text-[#616662] mt-0.5">
                        {formatDateBR(order.createdAt)} · {order.customerEmail} ·{' '}
                        {order.customerPhone}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Status do pedido ${order.code}`}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none cursor-pointer"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <a
                        href={waCustomerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#14633B] text-[#14633B] hover:bg-[#14633B] hover:text-white transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Avisar
                      </a>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-sm">
                    <ul className="space-y-1 text-[#4A4E4B]">
                      {order.items.map((item, i) => (
                        <li key={i}>
                          {item.quantity}x {item.name} ({item.size} · {item.color})
                        </li>
                      ))}
                      <li className="text-xs text-[#616662] pt-1">
                        Entrega: {order.address.city}/{order.address.state} ·{' '}
                        {order.shippingLabel}
                      </li>
                    </ul>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-[#616662]">
                        {order.paymentMethod === 'pix'
                          ? 'Pix'
                          : `Cartão (${order.installments ?? 1}x)`}
                      </p>
                      <p className="font-mono text-lg font-bold text-[#111412] tabular-nums">
                        {formatBRL(order.total)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredOrders.length === 0 && (
              <div className="bg-white border border-[#E3E1D8] p-10 text-center text-sm text-[#616662]">
                Nenhum pedido encontrado neste status.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'customers' && (
        <div className="bg-white border border-[#E3E1D8] overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="bg-[#F2F1EC] border-b border-[#E3E1D8] text-xs font-semibold text-[#4A4E4B]">
              <tr>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">WhatsApp</th>
                <th className="py-3 px-4">Cidade/UF</th>
                <th className="py-3 px-4 text-right">Pedidos</th>
                <th className="py-3 px-4 text-right">Total gasto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {customers.map((c) => {
                const cOrders = orders.filter(
                  (o) =>
                    o.customerId === c.id ||
                    o.customerEmail.toLowerCase() === c.email.toLowerCase(),
                );
                const spent = cOrders.reduce((s, o) => s + o.total, 0);
                return (
                  <tr key={c.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#111412]">{c.name}</p>
                      <p className="text-xs text-[#616662]">{c.email}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#4A4E4B]">
                      {c.phone}
                    </td>
                    <td className="py-3 px-4 text-[#4A4E4B]">
                      {c.address?.city
                        ? `${c.address.city}/${c.address.state}`
                        : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {cOrders.length}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      {formatBRL(spent)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Create/Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Editar produto' : 'Cadastrar produto'}
        >
          <div
            className="absolute inset-0 bg-[#0E110F]/60"
            onClick={() => setEditorOpen(false)}
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#E3E1D8] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E3E1D8]">
              <h2 className="font-display text-xl font-bold text-[#111412]">
                {editingId ? 'Editar produto' : 'Cadastrar novo produto'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="w-8 h-8 flex items-center justify-center border border-[#E3E1D8] cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Nome do produto
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Categoria
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as CategoryId)}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                >
                  <option value="camisetas">Camisetas</option>
                  <option value="moletons">Moletons</option>
                  <option value="bones">Bonés</option>
                  <option value="calcas">Calças</option>
                  <option value="acessorios">Acessórios</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Código SKU
                </label>
                <input
                  type="text"
                  value={formSku}
                  onChange={(e) => setFormSku(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Preço (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Quantidade em estoque
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Tamanhos (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={formSizes}
                  onChange={(e) => setFormSizes(e.target.value)}
                  placeholder="P, M, G, GG"
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Cores (Nome:#HEX, vírgula)
                </label>
                <input
                  type="text"
                  value={formColors}
                  onChange={(e) => setFormColors(e.target.value)}
                  placeholder="Preto:#141615, Verde:#14633B"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Material / Tecido
                </label>
                <input
                  type="text"
                  value={formMaterial}
                  onChange={(e) => setFormMaterial(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-2">
                  Foto do produto (escolha um modelo, envie arquivo ou cole URL)
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setFormImage(preset.url)}
                      className={`px-2.5 py-1 text-xs border cursor-pointer ${
                        formImage === preset.url
                          ? 'bg-[#111412] text-white border-[#111412]'
                          : 'bg-white text-[#4A4E4B] border-[#E3E1D8]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="URL da foto..."
                    className="flex-1 px-3 py-2 text-xs font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                  />
                  <label className="px-3 py-2 text-xs font-semibold bg-[#F2F1EC] border border-[#E3E1D8] hover:border-[#111412] cursor-pointer text-center whitespace-nowrap">
                    Enviar imagem
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111412] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="accent-[#14633B]"
                  />
                  Exibir nos destaques da página inicial
                </label>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E3E1D8] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-5 py-2.5 border border-[#E3E1D8] text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#14633B] hover:bg-[#0E4A2B] text-white text-xs font-semibold cursor-pointer"
              >
                {editingId ? 'Salvar alterações' : 'Cadastrar produto'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
