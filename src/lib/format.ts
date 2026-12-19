import type { CategoryId, Order, ShippingOption } from '../types';

export const WHATSAPP_NUMBER = '5511999998888';
export const STORE_EMAIL = 'contato@menordoreggae.com.br';
export const STORE_INSTAGRAM = '@menordoreggaestore';
export const FREE_SHIPPING_THRESHOLD = 299;
export const PIX_DISCOUNT_RATE = 0.05;

export const CATEGORY_LABELS: Record<CategoryId | 'todas', string> = {
  todas: 'Todas',
  camisetas: 'Camisetas',
  moletons: 'Moletons',
  bones: 'Bonés',
  calcas: 'Calças',
  acessorios: 'Acessórios',
};

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateBR(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(iso));
}

export function normalizeCep(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatCardNumber(raw: string): string {
  return raw
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function getRegionFromCep(cep: string): { region: string; stateHint: string; basePac: number; baseSedex: number; pacDays: string; sedexDays: string } {
  const clean = cep.replace(/\D/g, '');
  const first = Number(clean[0] ?? '0');

  if (first === 0 || first === 1) {
    return { region: 'São Paulo', stateHint: 'SP', basePac: 16.9, baseSedex: 24.9, pacDays: '3 a 5 dias úteis', sedexDays: '1 a 2 dias úteis' };
  }
  if (first === 2 || first === 3) {
    return { region: 'Sudeste', stateHint: first === 2 ? 'RJ' : 'MG', basePac: 21.9, baseSedex: 34.9, pacDays: '4 a 6 dias úteis', sedexDays: '2 a 3 dias úteis' };
  }
  if (first === 8 || first === 9) {
    return { region: 'Sul', stateHint: first === 8 ? 'PR' : 'RS', basePac: 24.9, baseSedex: 38.9, pacDays: '5 a 7 dias úteis', sedexDays: '2 a 4 dias úteis' };
  }
  if (first === 7) {
    return { region: 'Centro-Oeste', stateHint: 'DF', basePac: 26.9, baseSedex: 42.9, pacDays: '5 a 8 dias úteis', sedexDays: '3 a 4 dias úteis' };
  }
  if (first === 4 || first === 5) {
    return { region: 'Nordeste', stateHint: first === 4 ? 'BA' : 'PE', basePac: 29.9, baseSedex: 46.9, pacDays: '6 a 9 dias úteis', sedexDays: '3 a 5 dias úteis' };
  }
  return { region: 'Norte', stateHint: 'AM', basePac: 34.9, baseSedex: 54.9, pacDays: '8 a 12 dias úteis', sedexDays: '4 a 6 dias úteis' };
}

export function calculateShippingOptions(cep: string, subtotal: number): ShippingOption[] | null {
  const digits = cep.replace(/\D/g, '');
  if (digits.length !== 8) return null;

  const info = getRegionFromCep(digits);
  const qualifiesFree = subtotal >= FREE_SHIPPING_THRESHOLD;

  const options: ShippingOption[] = [
    {
      id: 'pac',
      label: qualifiesFree ? `PAC Grátis (${info.region})` : `PAC (${info.region})`,
      days: info.pacDays,
      price: qualifiesFree ? 0 : info.basePac,
    },
    {
      id: 'sedex',
      label: `SEDEX Expresso (${info.region})`,
      days: info.sedexDays,
      price: qualifiesFree ? Math.max(12.9, Number((info.baseSedex * 0.55).toFixed(2))) : info.baseSedex,
    },
  ];

  if (digits.startsWith('0')) {
    options.unshift({
      id: 'motoboy',
      label: 'Motoboy Grande SP',
      days: 'Hoje ou próximo dia útil',
      price: qualifiesFree ? 0 : 19.9,
    });
  }

  return options;
}

export function generatePixCode(orderCode: string, total: number): string {
  const amount = total.toFixed(2);
  const cleanCode = orderCode.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 12);
  return `00020126580014BR.GOV.BCB.PIX0136menordoreggae-pix-${cleanCode.toLowerCase()}520400005303986540${amount.length}${amount}5802BR5920MENORDOREGGAE STORE6009SAO PAULO62070503${cleanCode}6304A1B2`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsAppMessage(order: Order): string {
  const itemsText = order.items
    .map(
      (item) =>
        `• ${item.quantity}x ${item.name} (${item.size} · ${item.color}) — ${formatBRL(
          item.unitPrice * item.quantity,
        )}`,
    )
    .join('\n');

  const paymentText =
    order.paymentMethod === 'pix'
      ? 'Pix (5% de desconto aplicado)'
      : `Cartão de crédito (${order.installments ?? 1}x)`;

  return [
    `Salve! Acabei de fazer um pedido na MENORDOREGGAE STORE.`,
    ``,
    `Pedido: ${order.code}`,
    `Cliente: ${order.customerName}`,
    `Telefone: ${order.customerPhone}`,
    `Endereço: ${order.address.street}, ${order.address.number}${order.address.complement ? ` - ${order.address.complement}` : ''}, ${order.address.neighborhood}, ${order.address.city}/${order.address.state} - CEP ${order.address.cep}`,
    ``,
    `Itens:`,
    itemsText,
    ``,
    `Frete: ${order.shippingLabel} (${order.shippingPrice === 0 ? 'Grátis' : formatBRL(order.shippingPrice)})`,
    `Pagamento: ${paymentText}`,
    `Total: ${formatBRL(order.total)}`,
  ].join('\n');
}
