import { useState } from 'react';
import { LogOut, Package, User } from 'lucide-react';
import { formatBRL, formatDateBR, formatPhone, normalizeCep } from '../lib/format';
import type { Customer, Order } from '../types';

interface AccountPageProps {
  activeCustomer: Customer | null;
  orders: Order[];
  onRegister: (
    data: Omit<Customer, 'id' | 'createdAt'>,
  ) => { ok: true; customer: Customer } | { ok: false; error: string };
  onLogin: (
    email: string,
    password: string,
  ) => { ok: true; customer: Customer } | { ok: false; error: string };
  onLogout: () => void;
  onUpdateProfile: (id: string, patch: Partial<Customer>) => void;
}

export function AccountPage({
  activeCustomer,
  orders,
  onRegister,
  onLogin,
  onLogout,
  onUpdateProfile,
}: AccountPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [cep, setCep] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');

  if (activeCustomer) {
    const myOrders = orders.filter(
      (o) =>
        o.customerId === activeCustomer.id ||
        o.customerEmail.toLowerCase() === activeCustomer.email.toLowerCase(),
    );

    const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      onUpdateProfile(activeCustomer.id, {
        name: String(form.get('name') ?? activeCustomer.name),
        phone: String(form.get('phone') ?? activeCustomer.phone),
        address: {
          cep: normalizeCep(String(form.get('cep') ?? '')),
          street: String(form.get('street') ?? ''),
          number: String(form.get('number') ?? ''),
          neighborhood: String(form.get('neighborhood') ?? ''),
          city: String(form.get('city') ?? ''),
          state: String(form.get('state') ?? '').toUpperCase().slice(0, 2),
        },
      });
      setSavedMsg('Dados atualizados com sucesso.');
      window.setTimeout(() => setSavedMsg(''), 2500);
    };

    return (
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-10 border-b border-[#E3E1D8]">
          <div>
            <p className="text-xs font-medium text-[#616662]">Minha conta</p>
            <h1 className="font-display text-3xl font-bold text-[#111412]">
              Olá, {activeCustomer.name.split(' ')[0]}
            </h1>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#E3E1D8] hover:border-[#111412] bg-white text-xs font-semibold cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSave}
              className="bg-white border border-[#E3E1D8] p-6 space-y-4"
            >
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#111412]">
                <User className="w-4 h-4 text-[#14633B]" />
                Dados de cadastro
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">Nome</label>
                <input
                  name="name"
                  defaultValue={activeCustomer.name}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">E-mail</label>
                <input
                  value={activeCustomer.email}
                  disabled
                  className="w-full px-3 py-2 text-sm bg-[#F2F1EC] text-[#616662] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1">WhatsApp</label>
                <input
                  name="phone"
                  defaultValue={activeCustomer.phone}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111412] mb-1">CEP</label>
                  <input
                    name="cep"
                    defaultValue={activeCustomer.address?.cep ?? ''}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111412] mb-1">UF</label>
                  <input
                    name="state"
                    maxLength={2}
                    defaultValue={activeCustomer.address?.state ?? ''}
                    className="w-full px-3 py-2 text-sm font-mono uppercase bg-[#FAFAF8] border border-[#E3E1D8]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#111412] mb-1">Rua</label>
                  <input
                    name="street"
                    defaultValue={activeCustomer.address?.street ?? ''}
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111412] mb-1">Nº</label>
                  <input
                    name="number"
                    defaultValue={activeCustomer.address?.number ?? ''}
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111412] mb-1">Bairro</label>
                  <input
                    name="neighborhood"
                    defaultValue={activeCustomer.address?.neighborhood ?? ''}
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111412] mb-1">Cidade</label>
                  <input
                    name="city"
                    defaultValue={activeCustomer.address?.city ?? ''}
                    className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                  />
                </div>
              </div>

              {savedMsg && <p className="text-xs text-[#14633B] font-medium">{savedMsg}</p>}

              <button
                type="submit"
                className="w-full py-2.5 bg-[#14633B] hover:bg-[#0E4A2B] text-white text-xs font-semibold cursor-pointer"
              >
                Salvar alterações
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#111412] mb-4">
              <Package className="w-4 h-4 text-[#14633B]" />
              Meus pedidos ({myOrders.length})
            </h2>

            {myOrders.length === 0 ? (
              <div className="bg-white border border-[#E3E1D8] p-10 text-center">
                <p className="text-sm text-[#616662]">
                  Você ainda não possui pedidos registrados neste e-mail.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E3E1D8] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECEAE3]">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#111412]">
                          {order.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#616662]">
                          {formatDateBR(order.createdAt)}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#14633B]">
                        {order.status}
                      </span>
                    </div>
                    <ul className="mt-3 space-y-1 text-sm text-[#4A4E4B]">
                      {order.items.map((item, i) => (
                        <li key={i}>
                          {item.quantity}x {item.name} ({item.size} · {item.color})
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 pt-3 border-t border-[#ECEAE3] flex items-center justify-between text-sm">
                      <span className="text-xs text-[#616662]">
                        {order.paymentMethod === 'pix' ? 'Pix' : `Cartão (${order.installments ?? 1}x)`}
                      </span>
                      <span className="font-mono font-bold text-[#111412] tabular-nums">
                        {formatBRL(order.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLogin(loginEmail, loginPassword);
    if (!res.ok) setError(res.error);
    else setError('');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 4) {
      setError('Preencha nome, e-mail, WhatsApp e senha (mínimo 4 caracteres).');
      return;
    }
    const res = onRegister({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      address: cep
        ? {
            cep,
            street: '',
            number: '',
            neighborhood: '',
            city: city.trim(),
            state: state.trim().toUpperCase().slice(0, 2),
          }
        : undefined,
    });
    if (!res.ok) setError(res.error);
    else setError('');
  };

  return (
    <div className="mx-auto max-w-lg px-5 py-14 sm:px-8">
      <div className="bg-white border border-[#E3E1D8] p-6 sm:p-8">
        <p className="text-xs font-medium text-[#616662] mb-1">Área do cliente</p>
        <h1 className="font-display text-2xl font-bold text-[#111412] mb-6">
          {mode === 'register' ? 'Criar sua conta' : 'Entrar na sua conta'}
        </h1>

        <div className="grid grid-cols-2 border border-[#E3E1D8] mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2.5 text-xs font-semibold cursor-pointer ${
              mode === 'register'
                ? 'bg-[#111412] text-white'
                : 'bg-[#FAFAF8] text-[#4A4E4B]'
            }`}
          >
            Cadastrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2.5 text-xs font-semibold cursor-pointer ${
              mode === 'login'
                ? 'bg-[#111412] text-white'
                : 'bg-[#FAFAF8] text-[#4A4E4B]'
            }`}
          >
            Já tenho conta
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                required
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
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
              />
            </div>
            {error && <p className="text-xs text-[#B92622]">{error}</p>}
            <button
              type="submit"
              className="w-full py-3 bg-[#14633B] hover:bg-[#0E4A2B] text-white text-sm font-semibold cursor-pointer"
            >
              Entrar
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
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
            <div>
              <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                Senha
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 4 caracteres"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E3E1D8] focus:border-[#14633B] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  CEP (opcional)
                </label>
                <input
                  type="text"
                  value={cep}
                  onChange={(e) => setCep(normalizeCep(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  Cidade
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111412] mb-1.5">
                  UF
                </label>
                <input
                  type="text"
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 text-sm font-mono uppercase bg-[#FAFAF8] border border-[#E3E1D8]"
                />
              </div>
            </div>
            {error && <p className="text-xs text-[#B92622]">{error}</p>}
            <button
              type="submit"
              className="w-full py-3 bg-[#14633B] hover:bg-[#0E4A2B] text-white text-sm font-semibold cursor-pointer"
            >
              Cadastrar e entrar
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
