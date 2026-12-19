export type CategoryId =
  | 'camisetas'
  | 'moletons'
  | 'bones'
  | 'calcas'
  | 'acessorios';

export type PageRoute =
  | 'home'
  | 'shop'
  | 'product'
  | 'checkout'
  | 'about'
  | 'contact'
  | 'account'
  | 'admin';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategoryId;
  price: number;
  compareAtPrice?: number;
  description: string;
  material: string;
  image: string;
  imageFilter?: string;
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  featured: boolean;
  tag?: string;
  createdAt: string;
}

export interface CartItem {
  key: string; // productId::size::colorName
  productId: string;
  name: string;
  price: number;
  image: string;
  imageFilter?: string;
  size: string;
  color: string;
  quantity: number;
}

export interface ShippingOption {
  id: string;
  label: string;
  days: string;
  price: number;
}

export interface Address {
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf?: string;
  password?: string;
  address?: Address;
  createdAt: string;
}

export type OrderStatus =
  | 'Aguardando pagamento'
  | 'Pago'
  | 'Em separação'
  | 'Enviado'
  | 'Entregue'
  | 'Cancelado';

export type PaymentMethod = 'pix' | 'cartao';

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  code: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: Address;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingPrice: number;
  shippingLabel: string;
  total: number;
  paymentMethod: PaymentMethod;
  installments?: number;
  pixCode?: string;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}
