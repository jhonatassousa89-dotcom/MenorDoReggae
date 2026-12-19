import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  MessageCircle,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  calculateShippingOptions,
  formatBRL,
  formatCardNumber,
  formatExpiry,
  formatPhone,
  generatePixCode,
  getRegionFromCep,
  normalizeCep,
  PIX_DISCOUNT_RATE,
} from '../lib/format';
import type {
  CartItem,
  Customer,
  Order,
  PaymentMethod,
  ShippingOption,
} from '../types';
import { PixQrCode } from '../components/PixQrCode';

interface CheckoutPageProps {
  items: CartItem[];
  subtotal: number;
  activeCustomer: Customer | null;
  onPlaceOrder: (orderData: Omit<Order, 'id' | 'code' | 'createdAt' | 'status'>) => Order;
  onBackToShop: () => void;
}

export function CheckoutPage({
  items,
  subtotal,
  activeCustomer,
  onPlaceOrder,
  onBackToShop,
}: CheckoutPageProps) {
  const [name, setName] = useState(activeCustomer?.name ?? '');
  const [email, setEmail] = useState(activeCustomer?.email ?? '');
  const [phone, setPhone] = useState(activeCustomer?.phone ?? '');
  const [cep, setCep] = useState(activeCustomer?.address?.cep ?? '');
  const [street, setStreet] = useState(activeCustomer?.address?.street ?? '');
  const [number, setNumber] = useState(activeCustomer?.address?.number ?? '');
  const [complement, setComplement] = useState(activeCustomer?.address?.complement ?? '');
  const [neighborhood, setNeighborhood] = useState(activeCustomer?.address?.neighborhood ?? '');
  const [city, setCity] = useState(activeCustomer?.address?.city ?? '');
  const [state, setState] = useState(activeCustomer?.address?.state ?? '');

  const [shippingOptions, setShippingOptions] = useState<ShippingOption[] | null>(() =>
    activeCustomer?.address?.cep
      ? calculateShippingOptions(activeCustomer.address.cep, subtotal)
      : null,
  );
  const [selectedShippingId, setSelectedShippingId] = useState<string>('pac');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');

  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installments, setInstallments] = useState(3);

  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  const handleCepChange = (raw: string) => {
    const formatted = normalizeCep(raw);
    setCep(formatted);
    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 8) {
      const opts = calculateShippingOptions(formatted, subtotal);
      setShippingOptions(opts);
      if (opts && opts.length > 0) setSelectedShippingId(opts[0].id);
      if (!state) {
        const info = getRegionFromCep(digits);
        setState(info.stateHint);
      }
    } else {
      setShippingOptions(null);
    }
  };

  const selectedShipping =
    shippingOptions?.find((o) => o.id === selectedShippingId) ??
    shippingOptions?.[0] ??
    null;

  const shippingPrice = selectedShipping?.price ?? 0;
  const discount = paymentMethod === 'pix' ? Number((subtotal * PIX_DISCOUNT_RATE).toFixed(2)) : 0;
  const total = Math.max(0, subtotal - discount + shippingPrice);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Preencha seu nome, e-mail e WhatsApp.');
      return;
    }
    if (cep.replace(/\D/g, '').length !== 8 || !street.trim() || !number.trim() || !city.trim() || !state.trim()) {
      setError('Preencha o endereço completo com um CEP válido de 8 dígitos.');
      return;
    }
    if (!selectedShipping) {
      setError('Informe um CEP válido para calcular o frete.');
      return;
    }
    if (paymentMethod === 'cartao') {
      if (cardNumber.replace(/\D/g, '').length < 15 || !cardHolder.trim() || cardExpiry.length < 5 || cardCvv.length < 3) {
        setError('Preencha os dados do cartão de crédito para concluir.');
        return;
      }
    }

    setError('');
    const tempCode = `MR${Math.floor(1000 + Math.random() * 9000)}`;
    const pixCode = paymentMethod === 'pix' ? generatePixCode(tempCode, total) : undefined;

    const created = onPlaceOrder({
      customerName: name.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      address: {
        cep,
        street: street.trim(),
        number: number.trim(),
        complement: complement.trim() || undefined,
        neighborhood: neighborhood.trim() || 'Centro',
        city: city.trim(),
        state: state.trim().toUpperCase().slice(0, 2),
      },
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        unitPrice: item.price,
      })),
      subtotal,
      discount,
      shippingPrice,
      shippingLabel: selectedShipping.label,
      total,
      paymentMethod,
      installments: paymentMethod === 'cartao' ? installments : undefined,
      pixCode,
    });

    setConfirmedOrder(created);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (confirmedOrder) {
    const waUrl = buildWhatsAppUrl(buildOrderWhatsAppMessage(confirmedOrder));
    const copyPix = async () => {
      if (!confirmedOrder.pixCode) return;
      try {
        await navigator.clipboard.writeText(confirmedOrder.pixCode);
        setCopiedPix(true);
        window.setTimeout(() => setCopiedPix(false), 2000);
      } catch {
        setCopiedPix(false);
      }
    };

    return (
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <div className="bg-white border border-[#E3E1D8] p-6 sm:p-10">
          <div className="flex items-start gap-4 pb-6 border-b border-[#E3E1D8]">
            <CheckCircle2 className="w-8 h-8 text-[#14633B] shrink-0" />
            <div>
              <p className="font-mono text-xs font-semibold text-[#14633B]">
                Pedido {confirmedOrder.code}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111412] mt-1">
                {confirmedOrder.paymentMethod === 'pix'
                  ? 'Pedido registrado! Aguardando Pix'
                  : 'Pedido confirmado com sucesso!'}
              </h1>
              <p className="mt-2 text-sm text-[#4A4E4B]">
                Obrigado por comprar na MENORDOREGGAE STORE, {confirmedOrder.customerName.split(' ')[0]}.
                O estoque das peças já foi reservado para você.
              </p>
            </div>
          </div>

          {confirmedOrder.paymentMethod === 'pix' && confirmedOrder.pixCode && (
            <div className="my-8 bg-[#F2F1EC] border border-[#E3E1D8] p-6 flex flex-col sm:flex-row items-center gap-6">
              <PixQrCode seed={confirmedOrder.pixCode} />
              <div className="flex-1 min-w-0 w-full">
                <h2 className="font-display text-base font-bold text-[#111412]">
                  Pague com Pix (5% OFF aplicado)
                </h2>
                <p className="mt-1 text-xs text-[#4A4E4B]">
                  Total:{' '}
                  <span className="font-mono font-bold text-[#111412] tabular-nums">
                    {formatBRL(confirmedOrder.total)}
                  </span>
                </p>
                <p className="mt-3 text-[11px] font-mono break-all bg-white border border-[#E3E1D8] p-2.5 text-[#4A4E4B]">
                  {confirmedOrder.pixCode}
                </p>
                <button
                  type="button"
                  onClick={copyPix}
                  className="mt-3 inline-flex items-center gap-2 bg-[#111412] hover:bg-[#14633B] text-white px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
                >
                  {copiedPix ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPix ? 'Código copiado!' : 'Copiar código Pix'}
                </button>
              </div>
            </div>
          )}

          <div className="py-6 border-b border-[#E3E1D8] space-y-2 text-sm">
            <h2 className="font-display text-base font-bold text-[#111412] mb-3">
              Resumo do pedido
            </h2>
            {confirmedOrder.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex justify-between gap-4">
                <span className="text-[#4A4E4B]">
                  {item.quantity}x {item.name} ({item.size} · {item.color})
                </span>
                <span className="font-mono tabular-nums text-[#111412] shrink-0">
                  {formatBRL(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
            <div className="pt-3 mt-3 border-t border-[#ECEAE3] space-y-1 text-xs text-[#616662]">
              <div className="flex justify-between">
                <span>Frete ({confirmedOrder.shippingLabel})</span>
                <span className="font-mono tabular-nums">
                  {confirmedOrder.shippingPrice === 0
                    ? 'Grátis'
                    : formatBRL(confirmedOrder.shippingPrice)}
                </span>
              </div>
              {confirmedOrder.discount > 0 && (
                <div className="flex justify-between text-[#14633B]">
                  <span>Desconto Pix (5%)</span>
                  <span className="font-mono tabular-nums">
                    -{formatBRL(confirmedOrder.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base font-bold text-[#111412]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatBRL(confirmedOrder.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#14633B] hover:bg-[#0E4A2B] text-white px-5 py-3.5 text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enviar pedido no WhatsApp
            </a>
            <button
              type="button"
              onClick={onBackToShop}
              className="flex-1 inline-flex items-center justify-center px-5 py-3.5 border border-[#111412] text-[#111412] hover:bg-[#F2F1EC] text-sm font-semibold cursor-pointer transition-colors"
            >
              Continuar comprando
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#111412]">
          Seu carrinho está vazio
        </h1>
        <p className="mt-2 text-sm text-[#616662]">
          Adicione peças da loja para finalizar seu pedido.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 px-6 py-3 bg-[#14633B] text-white text-sm font-semibold cursor-pointer hover:bg-[#0E4A2B]"
        >
          Voltar para a loja
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#616662] hover:text-[#111412] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para a loja
      </button>

      <h1 className="font-display text-3xl font-bold tracking-tight text-[#111412] mb-8">
        Finalização do pedido
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        <div className="lg:col-span-7 space-y-8">
          {/* Customer */}
          <section className="bg-white border border-[#E3E1D8] p-6">
            <h2 className="font-display text-lg font-bold text-[#111412] mb-4">
              01. Seus dados
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Nome completo
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Address & Shipping */}
          <section className="bg-white border border-[#E3E1D8] p-6">
            <h2 className="font-display text-lg font-bold text-[#111412] mb-4">
              02. Entrega e frete
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  CEP
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={cep}
                  onChange={(e) => handleCepChange(e.target.value)}
                  placeholder="00000-000"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Rua / Avenida
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Número
                </label>
                <input
                  type="text"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Complemento
                </label>
                <input
                  type="text"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  placeholder="Opcional"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Bairro
                </label>
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Cidade
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Estado (UF)
                </label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  placeholder="SP"
                  className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                />
              </div>
            </div>

            {shippingOptions && (
              <div className="mt-6 pt-5 border-t border-[#ECEAE3]">
                <p className="text-xs font-semibold text-[#111412] mb-3">
                  Escolha a forma de envio
                </p>
                <div className="space-y-2">
                  {shippingOptions.map((opt) => {
                    const active = selectedShipping?.id === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between gap-4 p-3.5 border cursor-pointer transition-colors ${
                          active
                            ? 'border-[#14633B] bg-[#F2F7F4]'
                            : 'border-[#E3E1D8] bg-white hover:border-[#111412]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="shipping"
                            checked={active}
                            onChange={() => setSelectedShippingId(opt.id)}
                            className="accent-[#14633B]"
                          />
                          <div>
                            <p className="text-sm font-semibold text-[#111412]">
                              {opt.label}
                            </p>
                            <p className="text-xs text-[#616662]">{opt.days}</p>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums text-[#111412]">
                          {opt.price === 0 ? 'Grátis' : formatBRL(opt.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Payment */}
          <section className="bg-white border border-[#E3E1D8] p-6">
            <h2 className="font-display text-lg font-bold text-[#111412] mb-4">
              03. Pagamento
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                onClick={() => setPaymentMethod('pix')}
                className={`flex items-center justify-center gap-2 p-3.5 border text-sm font-semibold transition-colors cursor-pointer ${
                  paymentMethod === 'pix'
                    ? 'border-[#14633B] bg-[#14633B] text-white'
                    : 'border-[#E3E1D8] bg-[#FAFAF8] text-[#111412] hover:border-[#111412]'
                }`}
              >
                <QrCode className="w-4 h-4" />
                Pix (5% OFF)
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('cartao')}
                className={`flex items-center justify-center gap-2 p-3.5 border text-sm font-semibold transition-colors cursor-pointer ${
                  paymentMethod === 'cartao'
                    ? 'border-[#111412] bg-[#111412] text-white'
                    : 'border-[#E3E1D8] bg-[#FAFAF8] text-[#111412] hover:border-[#111412]'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Cartão
              </button>
            </div>

            {paymentMethod === 'pix' ? (
              <p className="text-sm text-[#4A4E4B] bg-[#F2F1EC] border border-[#E3E1D8] p-4 leading-relaxed">
                Ao finalizar, geramos seu QR Code e o código Pix copia e cola
                imediatamente com <strong>5% de desconto</strong> automático sobre
                os produtos.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                    Nome impresso no cartão
                  </label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="NOME COMO NO CARTÃO"
                    className="w-full px-3.5 py-2.5 text-sm uppercase bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                    Número do cartão
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="0000 0000 0000 0000"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                    Validade
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    placeholder="MM/AA"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                    CVV
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    placeholder="123"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                    Parcelamento (sem juros)
                  </label>
                  <select
                    value={installments}
                    onChange={(e) => setInstallments(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n}x de {formatBRL(total / n)} sem juros
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E3E1D8] p-6">
          <h2 className="font-display text-lg font-bold text-[#111412] mb-4">
            Resumo da compra
          </h2>
          <ul className="divide-y divide-[#ECEAE3] mb-5">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-[#111412]">
                    {item.quantity}x {item.name}
                  </p>
                  <p className="text-xs text-[#616662]">
                    {item.size} · {item.color}
                  </p>
                </div>
                <span className="font-mono text-sm tabular-nums text-[#111412] shrink-0">
                  {formatBRL(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-4 border-t border-[#E3E1D8] text-sm">
            <div className="flex justify-between text-[#4A4E4B]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatBRL(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#4A4E4B]">
              <span>Frete</span>
              <span className="font-mono tabular-nums">
                {!selectedShipping
                  ? 'Informe o CEP'
                  : selectedShipping.price === 0
                    ? 'Grátis'
                    : formatBRL(selectedShipping.price)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#14633B]">
                <span>Desconto Pix (5%)</span>
                <span className="font-mono tabular-nums">-{formatBRL(discount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-3 mt-2 border-t border-[#E3E1D8] text-lg font-bold text-[#111412]">
              <span>Total</span>
              <span className="font-mono tabular-nums">{formatBRL(total)}</span>
            </div>
          </div>

          {error && (
            <p className="mt-4 text-xs text-[#B92622] bg-[#FDF2F2] border border-[#F3C6C6] px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-6 w-full py-3.5 bg-[#14633B] hover:bg-[#0E4A2B] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {paymentMethod === 'pix'
              ? 'Gerar Pix e finalizar pedido'
              : 'Confirmar pagamento no cartão'}
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#616662]">
            <ShieldCheck className="w-4 h-4 text-[#14633B]" />
            Compra protegida · Ambiente de demonstração
          </p>
        </aside>
      </form>
    </div>
  );
}
