import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { calculateShippingCost } from '../services/orderService';
import type { CartActionResult, CartItem } from '../types/cart';
import type { Product, ProductSize } from '../types/product';
import { getDiscountAmount, getStockForSize } from '../utils/formatCurrency';

/**
 * Contexto global do Carrinho de Compras da ELLENGANTE.
 *
 * Responsabilidade:
 * - Gerenciar itens indexados pela chave lógica `productId + size`;
 * - Garantir validação rigorosa de estoque antes de adicionar ou incrementar quantidades;
 * - Calcular subtotal, economia total em promoções, frete e total;
 * - Persistir automaticamente no localStorage (`ellengante_cart_v1`).
 */

const CART_STORAGE_KEY = 'ellengante_cart_v1';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  totalSavings: number;
  shippingCost: number;
  total: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Product, size: ProductSize, quantity?: number) => CartActionResult;
  updateQuantity: (productId: string, size: ProductSize, quantity: number) => CartActionResult;
  removeItem: (productId: string, size: ProductSize) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string, size: ProductSize) => number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignora erro de armazenamento em modo restrito
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const getItemQuantity = useCallback(
    (productId: string, size: ProductSize): number => {
      const existing = items.find((item) => item.productId === productId && item.size === size);
      return existing ? existing.quantity : 0;
    },
    [items],
  );

  const addItem = useCallback(
    (product: Product, size: ProductSize, quantity = 1): CartActionResult => {
      const availableStock = getStockForSize(product, size);

      if (availableStock <= 0) {
        return {
          ok: false,
          message: `O tamanho ${size} está esgotado no momento.`,
        };
      }

      if (quantity <= 0) {
        return {
          ok: false,
          message: 'Informe uma quantidade válida.',
        };
      }

      const existing = items.find((item) => item.productId === product.id && item.size === size);
      const currentQty = existing?.quantity ?? 0;
      const desiredQty = currentQty + quantity;

      if (desiredQty > availableStock) {
        const remaining = Math.max(0, availableStock - currentQty);
        return {
          ok: false,
          message:
            remaining === 0
              ? `Você já atingiu o estoque máximo (${availableStock} un.) para o tamanho ${size}.`
              : `Restam apenas ${remaining} unidade(s) disponíveis no tamanho ${size}.`,
        };
      }

      setItems((prev) => {
        const index = prev.findIndex((item) => item.productId === product.id && item.size === size);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            quantity: updated[index].quantity + quantity,
            maxStock: availableStock,
            unitPrice: product.price,
            originalUnitPrice: product.originalPrice,
          };
          return updated;
        }

        const primaryImage = product.images[0]?.url || '';
        const newItem: CartItem = {
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          colorName: product.colorName,
          imageUrl: primaryImage,
          size,
          unitPrice: product.price,
          originalUnitPrice: product.originalPrice,
          quantity,
          maxStock: availableStock,
        };
        return [...prev, newItem];
      });

      return { ok: true };
    },
    [items],
  );

  const updateQuantity = useCallback(
    (productId: string, size: ProductSize, quantity: number): CartActionResult => {
      const existing = items.find((item) => item.productId === productId && item.size === size);
      if (!existing) {
        return { ok: false, message: 'Item não encontrado no carrinho.' };
      }

      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter((item) => !(item.productId === productId && item.size === size)),
        );
        return { ok: true };
      }

      if (quantity > existing.maxStock) {
        return {
          ok: false,
          message: `Limite de estoque atingido (${existing.maxStock} un. disponíveis no tamanho ${size}).`,
        };
      }

      setItems((prev) =>
        prev.map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity }
            : item,
        ),
      );

      return { ok: true };
    },
    [items],
  );

  const removeItem = useCallback((productId: string, size: ProductSize) => {
    setItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = Number(
      items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0).toFixed(2),
    );
    const totalSavings = Number(
      items
        .reduce(
          (acc, item) =>
            acc + getDiscountAmount(item.originalUnitPrice, item.unitPrice) * item.quantity,
          0,
        )
        .toFixed(2),
    );
    const shippingCost = calculateShippingCost(subtotal);
    const total = Number((subtotal + shippingCost).toFixed(2));

    return { totalItems, subtotal, totalSavings, shippingCost, total };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ...totals,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    }),
    [
      items,
      totals,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart deve ser utilizado dentro de um CartProvider.');
  }
  return context;
}
