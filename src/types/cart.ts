import type { ProductSize } from './product';

/**
 * Representa um item adicionado ao carrinho de compras.
 * A chave única lógica de cada item é composta por `productId + size`.
 */
export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  colorName: string;
  imageUrl: string;
  size: ProductSize;
  unitPrice: number;
  originalUnitPrice: number | null;
  quantity: number;
  maxStock: number;
}

export interface CartActionResult {
  ok: boolean;
  message?: string;
}
