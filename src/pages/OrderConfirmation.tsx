import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Copy, Check } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { orderService } from '../services/orderService';
import type { Order } from '../types/order';
import { formatCurrency, formatDateBR } from '../utils/formatCurrency';

/**
 * Página de Confirmação de Pedido (`/pedido/:orderId`).
 * Exibe o código gerado do pedido, instruções de pagamento simulado e resumo completo.
 */

const PAYMENT_LABEL: Record<Order['paymentMethod'], string> = {
  PIX: 'Pix',
  CREDIT_CARD: 'Cartão de Crédito',
  BOLETO: 'Boleto Bancário',
};

export function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId) {
      setError('Código do pedido não informado.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await orderService.getOrderById(orderId);
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Pedido não encontrado.');
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
        <h1 className="text-lg font-medium text-[#111111]">Pedido não encontrado</h1>
        <p className="mt-1 text-xs text-neutral-500">{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" size="sm" onClick={loadOrder}>
            Tentar novamente
          </Button>
          <Link to="/">
            <Button size="sm">Voltar à loja</Button>
          </Link>
        </div>
      </div>
    );
  }

  const simulatedPixCode = `00020126580014BR.GOV.BCB.PIX0126contato@ellengante.com.br5204000053039865802BR5910ELLENGANTE62170513${order.code}`;

  function handleCopyCode() {
    navigator.clipboard?.writeText(simulatedPixCode).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-8 border border-neutral-200 bg-white p-6 sm:p-10">
        {/* Cabeçalho de Sucesso */}
        <div className="space-y-3 border-b border-neutral-200 pb-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
            Pedido recebido com sucesso
          </p>
          <h1 className="text-2xl font-normal text-[#111111]">Obrigado, {order.customerName}</h1>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="border border-neutral-300 bg-[#FAFAFA] px-3 py-1 text-xs font-medium tracking-[0.12em] text-[#111111]">
              {order.code}
            </span>
            <Badge variant={order.status === 'PAID' ? 'success' : 'warning'}>
              {order.status === 'PAID' ? 'Pagamento aprovado' : 'Aguardando pagamento'}
            </Badge>
          </div>
          <p className="text-xs text-neutral-500">
            Registrado em {formatDateBR(order.createdAt)} • Comprovante enviado para{' '}
            <strong className="text-[#111111]">{order.customerEmail}</strong>
          </p>
        </div>

        {/* Instruções de Pagamento Simulado */}
        {order.paymentMethod === 'PIX' && (
          <div className="space-y-3 border border-neutral-200 bg-[#FAFAFA] p-5">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#111111]">
              Código Pix Copia e Cola (simulado)
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate border border-neutral-200 bg-white px-3 py-2 text-[11px] text-neutral-600">
                {simulatedPixCode}
              </code>
              <Button variant="outline" size="sm" onClick={handleCopyCode}>
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
            </div>
          </div>
        )}

        {/* Resumo dos Dados */}
        <div className="grid grid-cols-1 gap-6 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111]">
              Endereço de Entrega
            </h2>
            <p className="text-neutral-600">
              {order.shippingAddress.street}, {order.shippingAddress.number}
              {order.shippingAddress.complement ? ` — ${order.shippingAddress.complement}` : ''}
            </p>
            <p className="text-neutral-600">
              {order.shippingAddress.neighborhood} • {order.shippingAddress.city}/
              {order.shippingAddress.state}
            </p>
            <p className="text-neutral-500">CEP {order.shippingAddress.zipCode}</p>
          </div>

          <div className="space-y-1">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111]">
              Pagamento
            </h2>
            <p className="text-neutral-600">{PAYMENT_LABEL[order.paymentMethod]}</p>
            <p className="text-neutral-500">CPF {order.customerDocument}</p>
            <p className="text-neutral-500">{order.customerPhone}</p>
          </div>
        </div>

        {/* Itens Comprados */}
        <div className="space-y-3 border-t border-neutral-200 pt-6">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111]">
            Peças do Pedido
          </h2>
          <ul className="divide-y divide-neutral-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-16 w-12 shrink-0 bg-neutral-100 object-cover"
                />
                <div className="min-w-0 flex-1 text-xs">
                  <Link
                    to={`/produto/${item.productSlug}`}
                    className="font-medium text-[#111111] hover:underline"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-neutral-500">
                    Tam. {item.size} • Cor {item.colorName} • Qtd. {item.quantity}
                  </p>
                </div>
                <p className="text-xs font-medium text-[#111111]">
                  {formatCurrency(item.subtotal)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Totais */}
        <div className="space-y-1.5 border-t border-neutral-200 pt-5 text-xs">
          <div className="flex justify-between text-neutral-600">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Economia em promoções</span>
              <span>- {formatCurrency(order.discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-neutral-600">
            <span>Frete</span>
            <span>{order.shippingCost === 0 ? 'Grátis' : formatCurrency(order.shippingCost)}</span>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-medium text-[#111111]">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
          <Link to="/minha-conta">
            <Button variant="outline" fullWidth>
              Ver meus pedidos
            </Button>
          </Link>
          <Link to="/">
            <Button fullWidth>Continuar comprando</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
