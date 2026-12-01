import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { FREE_SHIPPING_THRESHOLD } from '../../services/orderService';
import { formatCurrency } from '../../utils/formatCurrency';
import { Button } from '../ui/Button';

/**
 * Gaveta lateral do Carrinho de Compras (CartDrawer).
 *
 * Responsabilidade:
 * - Listar itens adicionados com foto, nome, tamanho e preço unitário;
 * - Permitir incremento/decremento respeitando rigorosamente o estoque máximo (`maxStock`);
 * - Exibir resumo de subtotal, economia em promoções, frete e botão para Checkout.
 */

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    totalSavings,
    shippingCost,
    total,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  const navigate = useNavigate();
  const [stockFeedback, setStockFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isDrawerOpen) {
      setStockFeedback(null);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDrawer();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  function handleChangeQuantity(productId: string, size: (typeof items)[number]['size'], next: number) {
    const result = updateQuantity(productId, size, next);
    if (!result.ok && result.message) {
      setStockFeedback(result.message);
    } else {
      setStockFeedback(null);
    }
  }

  function handleGoToCheckout() {
    closeDrawer();
    navigate('/checkout');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de compras"
      onClick={closeDrawer}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#111111]" />
            <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-[#111111]">
              Sacola ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fechar sacola"
            className="flex h-8 w-8 items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-[#111111]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Barra de Frete Grátis */}
        {items.length > 0 && (
          <div className="border-b border-neutral-100 bg-[#FAFAFA] px-6 py-3 text-xs text-neutral-600">
            {missingForFreeShipping > 0 ? (
              <p>
                Faltam <strong className="text-[#111111]">{formatCurrency(missingForFreeShipping)}</strong>{' '}
                para ganhar <strong className="text-[#111111]">frete grátis</strong>.
              </p>
            ) : (
              <p className="font-medium text-emerald-800">
                Você ganhou frete grátis nesta compra.
              </p>
            )}
          </div>
        )}

        {/* Alerta de limite de estoque */}
        {stockFeedback && (
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-xs text-amber-900">
            {stockFeedback}
          </div>
        )}

        {/* Lista de Itens */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-medium text-[#111111]">Sua sacola está vazia</p>
              <p className="mt-1 max-w-xs text-xs text-neutral-500">
                Explore nossa curadoria minimalista e adicione suas peças favoritas.
              </p>
              <Button variant="outline" size="sm" className="mt-6" onClick={closeDrawer}>
                Continuar comprando
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {items.map((item) => {
                const reachedLimit = item.quantity >= item.maxStock;
                return (
                  <li key={`${item.productId}-${item.size}`} className="flex gap-4 py-4 first:pt-0">
                    <Link
                      to={`/produto/${item.productSlug}`}
                      onClick={closeDrawer}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-neutral-100"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/produto/${item.productSlug}`}
                            onClick={closeDrawer}
                            className="text-xs font-medium text-[#111111] hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                            Tam. {item.size} • {item.colorName}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.size)}
                          aria-label={`Remover ${item.productName}`}
                          className="p-1 text-neutral-400 transition-colors hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-end justify-between">
                        <div>
                          <div className="inline-flex items-center border border-neutral-300">
                            <button
                              type="button"
                              onClick={() =>
                                handleChangeQuantity(item.productId, item.size, item.quantity - 1)
                              }
                              aria-label="Diminuir quantidade"
                              className="flex h-7 w-7 items-center justify-center text-neutral-700 hover:bg-neutral-100"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleChangeQuantity(item.productId, item.size, item.quantity + 1)
                              }
                              aria-label="Aumentar quantidade"
                              className={[
                                'flex h-7 w-7 items-center justify-center transition-colors',
                                reachedLimit
                                  ? 'text-neutral-300 hover:bg-neutral-50'
                                  : 'text-neutral-700 hover:bg-neutral-100',
                              ].join(' ')}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          {reachedLimit && (
                            <p className="mt-1 text-[10px] text-amber-700">
                              Máx. em estoque ({item.maxStock})
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          {item.originalUnitPrice && item.originalUnitPrice > item.unitPrice && (
                            <p className="text-[11px] text-neutral-400 line-through">
                              {formatCurrency(item.originalUnitPrice * item.quantity)}
                            </p>
                          )}
                          <p className="text-xs font-medium text-[#111111]">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </p>
                          <p className="text-[10px] text-neutral-400">
                            {formatCurrency(item.unitPrice)} / un.
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Rodapé com Resumo */}
        {items.length > 0 && (
          <div className="space-y-4 border-t border-neutral-200 bg-[#FAFAFA] px-6 py-5">
            <div className="space-y-1.5 text-xs">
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
                <span>Frete estimado</span>
                <span>{shippingCost === 0 ? 'Grátis' : formatCurrency(shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-2.5 text-sm font-medium text-[#111111]">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <Button fullWidth size="lg" onClick={handleGoToCheckout}>
              Finalizar Compra
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
