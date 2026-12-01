import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Barcode, CreditCard, Lock, QrCode, ShoppingBag } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import type { CreateOrderDTO, PaymentMethod } from '../types/order';
import { formatCurrency } from '../utils/formatCurrency';
import {
  BRAZILIAN_STATES,
  formatCep,
  formatCpf,
  formatPhone,
  isValidCep,
  isValidCpf,
  isValidEmail,
  isValidPhone,
} from '../utils/validators';

/**
 * Página de Checkout (`/checkout`).
 *
 * Responsabilidade:
 * - Validar dados do cliente, endereço com máscara de CEP e método de pagamento simulado;
 * - Enviar `CreateOrderDTO` para `orderService.createOrder`, abatendo estoque no mock/API;
 * - Limpar o carrinho e redirecionar para `/pedido/:orderId`.
 */

interface CheckoutErrors {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerDocument?: string;
  zipCode?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  submit?: string;
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: typeof QrCode;
}> = [
  {
    id: 'PIX',
    title: 'Pix',
    subtitle: 'Aprovação instantânea via código copia e cola',
    icon: QrCode,
  },
  {
    id: 'CREDIT_CARD',
    title: 'Cartão de Crédito',
    subtitle: 'Até 6x sem juros (simulação imediata)',
    icon: CreditCard,
  },
  {
    id: 'BOLETO',
    title: 'Boleto Bancário',
    subtitle: 'Vencimento em até 2 dias úteis',
    icon: Barcode,
  },
];

export function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, totalSavings, shippingCost, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? '');
  const [customerDocument, setCustomerDocument] = useState('');

  const [zipCode, setZipCode] = useState(user?.defaultAddress?.zipCode ?? '');
  const [street, setStreet] = useState(user?.defaultAddress?.street ?? '');
  const [number, setNumber] = useState(user?.defaultAddress?.number ?? '');
  const [complement, setComplement] = useState(user?.defaultAddress?.complement ?? '');
  const [neighborhood, setNeighborhood] = useState(user?.defaultAddress?.neighborhood ?? '');
  const [city, setCity] = useState(user?.defaultAddress?.city ?? '');
  const [state, setState] = useState(user?.defaultAddress?.state ?? 'SP');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [installments, setInstallments] = useState('1');

  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <ShoppingBag className="mx-auto mb-3 h-8 w-8 text-neutral-300" />
        <h1 className="text-lg font-medium text-[#111111]">Sua sacola está vazia</h1>
        <p className="mt-1 text-xs text-neutral-500">
          Adicione peças ao carrinho antes de prosseguir para o checkout.
        </p>
        <Link to="/" className="mt-6 inline-block">
          <Button size="md">Voltar à loja</Button>
        </Link>
      </div>
    );
  }

  function validateForm(): CheckoutErrors {
    const next: CheckoutErrors = {};

    if (customerName.trim().length < 3) next.customerName = 'Informe seu nome completo.';
    if (!isValidEmail(customerEmail)) next.customerEmail = 'Informe um e-mail válido.';
    if (!isValidPhone(customerPhone)) next.customerPhone = 'Informe um telefone válido com DDD.';
    if (!isValidCpf(customerDocument)) next.customerDocument = 'Informe um CPF válido.';

    if (!isValidCep(zipCode)) next.zipCode = 'Informe um CEP válido (00000-000).';
    if (street.trim().length < 3) next.street = 'Informe o logradouro.';
    if (number.trim().length === 0) next.number = 'Informe o número.';
    if (neighborhood.trim().length < 2) next.neighborhood = 'Informe o bairro.';
    if (city.trim().length < 2) next.city = 'Informe a cidade.';
    if (!state) next.state = 'Selecione o estado.';

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload: CreateOrderDTO = {
      userId: user?.id ?? null,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      customerDocument: customerDocument.trim(),
      shippingAddress: {
        zipCode: zipCode.trim(),
        street: street.trim(),
        number: number.trim(),
        complement: complement.trim() || undefined,
        neighborhood: neighborhood.trim(),
        city: city.trim(),
        state,
      },
      paymentMethod,
      items: items.map((item) => ({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
      })),
    };

    setIsSubmitting(true);
    try {
      const createdOrder = await orderService.createOrder(payload);
      clearCart();
      navigate(`/pedido/${createdOrder.id}`, { replace: true });
    } catch (err) {
      setErrors({
        submit:
          err instanceof Error
            ? err.message
            : 'Não foi possível concluir o pedido. Tente novamente.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">
            Finalização de Compra
          </p>
          <h1 className="mt-1 text-2xl font-normal text-[#111111]">Checkout ELLENGANTE</h1>
        </div>
        {!user && (
          <p className="text-xs text-neutral-500">
            Já possui conta?{' '}
            <Link
              to="/login"
              state={{ from: { pathname: '/checkout' } }}
              className="font-medium text-[#111111] underline underline-offset-4"
            >
              Entrar para salvar no histórico
            </Link>
          </p>
        )}
      </div>

      {errors.submit && (
        <div className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Coluna Esquerda: Formulário */}
        <div className="space-y-8 lg:col-span-7">
          {/* 1. Dados do Cliente */}
          <section className="space-y-4 border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#111111]">
              1. Dados do Cliente
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Nome completo"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  error={errors.customerName}
                  placeholder="Nome e sobrenome"
                />
              </div>
              <Input
                label="E-mail"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                error={errors.customerEmail}
                placeholder="voce@exemplo.com.br"
              />
              <Input
                label="Telefone / WhatsApp"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(formatPhone(e.target.value))}
                error={errors.customerPhone}
                placeholder="(11) 99999-9999"
              />
              <div className="sm:col-span-2">
                <Input
                  label="CPF"
                  required
                  value={customerDocument}
                  onChange={(e) => setCustomerDocument(formatCpf(e.target.value))}
                  error={errors.customerDocument}
                  placeholder="000.000.000-00"
                  helperText="Necessário para emissão da nota fiscal eletrônica."
                />
              </div>
            </div>
          </section>

          {/* 2. Endereço de Entrega */}
          <section className="space-y-4 border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#111111]">
              2. Endereço de Entrega
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
              <div className="sm:col-span-2">
                <Input
                  label="CEP"
                  required
                  value={zipCode}
                  onChange={(e) => setZipCode(formatCep(e.target.value))}
                  error={errors.zipCode}
                  placeholder="00000-000"
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  label="Rua / Logradouro"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  error={errors.street}
                  placeholder="Ex.: Rua Bela Cintra"
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Número"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  error={errors.number}
                  placeholder="1420"
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  label="Complemento"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  placeholder="Apto, bloco, referência (opcional)"
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Bairro"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  error={errors.neighborhood}
                  placeholder="Consolação"
                />
              </div>
              <div className="sm:col-span-3">
                <Input
                  label="Cidade"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  error={errors.city}
                  placeholder="São Paulo"
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-1">
                <label
                  htmlFor="checkout-state"
                  className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-700"
                >
                  UF<span className="ml-0.5 text-neutral-400">*</span>
                </label>
                <select
                  id="checkout-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="h-11 border border-neutral-300 bg-white px-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  {BRAZILIAN_STATES.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
                {errors.state && <p className="text-xs text-red-600">{errors.state}</p>}
              </div>
            </div>
          </section>

          {/* 3. Pagamento Simulado */}
          <section className="space-y-4 border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#111111]">
              3. Forma de Pagamento
            </h2>

            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isSelected = paymentMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={[
                      'flex cursor-pointer items-center gap-3.5 border p-4 transition-colors',
                      isSelected
                        ? 'border-[#111111] bg-[#FAFAFA]'
                        : 'border-neutral-200 hover:border-neutral-400',
                    ].join(' ')}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => setPaymentMethod(option.id)}
                      className="h-4 w-4 accent-[#111111]"
                    />
                    <Icon className="h-4 w-4 shrink-0 text-[#111111]" />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#111111]">
                        {option.title}
                      </p>
                      <p className="text-xs text-neutral-500">{option.subtitle}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            {paymentMethod === 'CREDIT_CARD' && (
              <div className="border-t border-neutral-100 pt-4">
                <label
                  htmlFor="checkout-installments"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-700"
                >
                  Parcelamento (simulado)
                </label>
                <select
                  id="checkout-installments"
                  value={installments}
                  onChange={(e) => setInstallments(e.target.value)}
                  className="h-11 w-full border border-neutral-300 bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((parcel) => (
                    <option key={parcel} value={parcel}>
                      {parcel}x de {formatCurrency(total / parcel)} sem juros
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-[11px] text-neutral-500">
                  Pagamento em ambiente de demonstração: nenhuma cobrança real será efetuada.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Coluna Direita: Resumo do Pedido */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-5 border border-neutral-200 bg-white p-6">
            <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#111111]">
              Resumo do Pedido
            </h2>

            <ul className="divide-y divide-neutral-100">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center gap-3 py-3 first:pt-0"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="h-16 w-12 shrink-0 bg-neutral-100 object-cover"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="truncate font-medium text-[#111111]">{item.productName}</p>
                    <p className="text-neutral-500">
                      Tam. {item.size} • Qtd. {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-[#111111]">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-neutral-200 pt-4 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Economia em promoções</span>
                  <span>- {formatCurrency(totalSavings)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Frete</span>
                <span>{shippingCost === 0 ? 'Grátis' : formatCurrency(shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-medium text-[#111111]">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
              <Lock className="h-3.5 w-3.5" />
              Confirmar Pedido
            </Button>

            <p className="text-center text-[11px] text-neutral-400">
              Ao confirmar, o estoque das peças selecionadas é reservado imediatamente.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
