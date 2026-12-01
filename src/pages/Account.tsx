import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, LogOut, Package, ShoppingBag } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import type { Order, OrderStatus } from '../types/order';
import { formatCurrency, formatDateBR } from '../utils/formatCurrency';

/**
 * Página Minha Conta (`/minha-conta`) — rota protegida.
 * Exibe dados cadastrais do cliente e histórico de pedidos via `orderService.getOrdersByUser`.
 */

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; variant: 'success' | 'warning' | 'neutral' }
> = {
  PAID: { label: 'Pago', variant: 'success' },
  PENDING_PAYMENT: { label: 'Aguardando pagamento', variant: 'warning' },
  CANCELED: { label: 'Cancelado', variant: 'neutral' },
};

const PAYMENT_LABELS: Record<Order['paymentMethod'], string> = {
  PIX: 'Pix',
  CREDIT_CARD: 'Cartão de Crédito',
  BOLETO: 'Boleto Bancário',
};

export function Account() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await orderService.getOrdersByUser(user.id);
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar seus pedidos.');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Cabeçalho do Perfil */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">Minha Conta</p>
          <h1 className="mt-1 text-2xl font-normal text-[#111111]">Olá, {user.name}</h1>
          <p className="mt-1 text-xs text-neutral-500">
            {user.email}
            {user.phone ? ` • ${user.phone}` : ''}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="h-3.5 w-3.5" />
          Sair da conta
        </Button>
      </div>

      {/* Histórico de Pedidos */}
      <section className="mt-10 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#111111]">
            Histórico de Pedidos
          </h2>
          {!isLoading && (
            <span className="text-xs text-neutral-500">
              {orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'}
            </span>
          )}
        </div>

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        )}

        {!isLoading && error && (
          <div className="border border-neutral-200 bg-white p-10 text-center">
            <AlertCircle className="mx-auto mb-3 h-7 w-7 text-neutral-400" />
            <p className="text-sm font-medium text-[#111111]">Erro ao carregar pedidos</p>
            <p className="mt-1 text-xs text-neutral-500">{error}</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={loadOrders}>
              Tentar novamente
            </Button>
          </div>
        )}

        {!isLoading && !error && orders.length === 0 && (
          <div className="border border-neutral-200 bg-white p-12 text-center">
            <ShoppingBag className="mx-auto mb-3 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-medium text-[#111111]">Você ainda não realizou pedidos</p>
            <p className="mt-1 text-xs text-neutral-500">
              Assim que finalizar uma compra, ela aparecerá aqui com todos os detalhes.
            </p>
            <Link to="/" className="mt-5 inline-block">
              <Button size="sm">Explorar catálogo</Button>
            </Link>
          </div>
        )}

        {!isLoading && !error && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              return (
                <article
                  key={order.id}
                  className="border border-neutral-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111111]">
                          <Package className="h-4 w-4 text-neutral-500" />
                          Pedido {order.code}
                        </span>
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Realizado em {formatDateBR(order.createdAt)} •{' '}
                        {PAYMENT_LABELS[order.paymentMethod]}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium text-[#111111]">
                        {formatCurrency(order.total)}
                      </p>
                      <Link
                        to={`/pedido/${order.id}`}
                        className="mt-1 inline-block text-[11px] uppercase tracking-[0.12em] text-neutral-600 underline underline-offset-4 hover:text-[#111111]"
                      >
                        Ver comprovante
                      </Link>
                    </div>
                  </div>

                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="h-14 w-11 shrink-0 bg-neutral-100 object-cover"
                        />
                        <div className="min-w-0 text-xs">
                          <p className="truncate font-medium text-[#111111]">{item.productName}</p>
                          <p className="text-neutral-500">
                            Tam. {item.size} • Qtd. {item.quantity} •{' '}
                            {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
