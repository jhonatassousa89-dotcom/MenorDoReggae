import { useEffect, useState } from 'react';
import { INITIAL_CUSTOMERS, INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/seed';
import type { CartItem, Customer, Order, OrderStatus, Product } from '../types';

const STORAGE_KEYS = {
  products: 'mdr_products_v1',
  cart: 'mdr_cart_v1',
  orders: 'mdr_orders_v1',
  customers: 'mdr_customers_v1',
  activeCustomerId: 'mdr_active_customer_v1',
  adminAuth: 'mdr_admin_auth_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useStore() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadJson<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS),
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJson<CartItem[]>(STORAGE_KEYS.cart, []),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadJson<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS),
  );
  const [customers, setCustomers] = useState<Customer[]>(() =>
    loadJson<Customer[]>(STORAGE_KEYS.customers, INITIAL_CUSTOMERS),
  );
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(() =>
    loadJson<string | null>(STORAGE_KEYS.activeCustomerId, null),
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.adminAuth, false),
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.activeCustomerId, JSON.stringify(activeCustomerId));
  }, [activeCustomerId]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.adminAuth, JSON.stringify(isAdminAuthenticated));
  }, [isAdminAuthenticated]);

  const activeCustomer = customers.find((c) => c.id === activeCustomerId) ?? null;
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const addToCart = (product: Product, size: string, color: string, quantity = 1) => {
    const key = `${product.id}::${size}::${color}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      const maxStock = Math.max(1, product.stock);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(maxStock, item.quantity + quantity) }
            : item,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          imageFilter: product.imageFilter,
          size,
          color,
          quantity: Math.min(maxStock, quantity),
        },
      ];
    });
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const product = products.find((p) => p.id === item.productId);
          const maxStock = product ? Math.max(1, product.stock) : 99;
          const next = Math.min(maxStock, item.quantity + delta);
          return next <= 0 ? null : { ...item, quantity: next };
        })
        .filter((item): item is CartItem => item !== null),
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setCart([]);

  const addProduct = (data: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct: Product = {
      ...data,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
  };

  const registerCustomer = (data: Omit<Customer, 'id' | 'createdAt'>): { ok: true; customer: Customer } | { ok: false; error: string } => {
    const normalizedEmail = data.email.trim().toLowerCase();
    if (customers.some((c) => c.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'Já existe uma conta cadastrada com este e-mail.' };
    }
    const customer: Customer = {
      ...data,
      email: normalizedEmail,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [customer, ...prev]);
    setActiveCustomerId(customer.id);
    return { ok: true, customer };
  };

  const loginCustomer = (email: string, password: string): { ok: true; customer: Customer } | { ok: false; error: string } => {
    const normalizedEmail = email.trim().toLowerCase();
    const found = customers.find((c) => c.email.toLowerCase() === normalizedEmail);
    if (!found) {
      return { ok: false, error: 'E-mail não encontrado. Crie sua conta abaixo.' };
    }
    if (found.password && found.password !== password) {
      return { ok: false, error: 'Senha incorreta. Tente novamente.' };
    }
    setActiveCustomerId(found.id);
    return { ok: true, customer: found };
  };

  const logoutCustomer = () => setActiveCustomerId(null);

  const updateCustomerProfile = (id: string, patch: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const placeOrder = (orderData: Omit<Order, 'id' | 'code' | 'createdAt' | 'status'>): Order => {
    const nextNumber = 1001 + orders.length + Math.floor(Math.random() * 4);
    const code = `#MR-${nextNumber}`;
    const status: OrderStatus = orderData.paymentMethod === 'pix' ? 'Aguardando pagamento' : 'Pago';
    const order: Order = {
      ...orderData,
      id: `ord-${Date.now()}`,
      code,
      status,
      createdAt: new Date().toISOString(),
    };

    // Upsert customer record if email isn't registered yet
    const normalizedEmail = order.customerEmail.trim().toLowerCase();
    const existingCustomer = customers.find((c) => c.email.toLowerCase() === normalizedEmail);
    if (!existingCustomer) {
      const created: Customer = {
        id: `cust-${Date.now()}`,
        name: order.customerName,
        email: normalizedEmail,
        phone: order.customerPhone,
        address: order.address,
        createdAt: new Date().toISOString(),
      };
      setCustomers((prev) => [created, ...prev]);
      order.customerId = created.id;
    } else {
      order.customerId = existingCustomer.id;
    }

    setOrders((prev) => [order, ...prev]);

    // Decrement product stock
    setProducts((prev) =>
      prev.map((prod) => {
        const orderedQty = order.items
          .filter((item) => item.productId === prod.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (orderedQty === 0) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - orderedQty) };
      }),
    );

    clearCart();
    return order;
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  return {
    products,
    cart,
    cartCount,
    cartSubtotal,
    orders,
    customers,
    activeCustomer,
    isAdminAuthenticated,
    setIsAdminAuthenticated,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    addProduct,
    updateProduct,
    deleteProduct,
    registerCustomer,
    loginCustomer,
    logoutCustomer,
    updateCustomerProfile,
    placeOrder,
    updateOrderStatus,
  };
}
