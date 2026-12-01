import type { Product, ProductSize } from '../types/product';

/**
 * Utilitários de formatação monetária, datas e cálculos derivados de produto.
 */

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value: number): string {
  return brlFormatter.format(value);
}

/**
 * Formata o valor de desconto de forma compacta para selos (ex.: "R$ 60 de desconto").
 */
export function formatDiscountLabel(originalPrice: number | null, price: number): string | null {
  if (!originalPrice || originalPrice <= price) {
    return null;
  }
  const diff = originalPrice - price;
  const formatted = Number.isInteger(diff)
    ? `R$ ${diff.toLocaleString('pt-BR')}`
    : formatCurrency(diff);
  return `${formatted} de desconto`;
}

export function getDiscountAmount(originalPrice: number | null, price: number): number {
  if (!originalPrice || originalPrice <= price) {
    return 0;
  }
  return Number((originalPrice - price).toFixed(2));
}

export function formatDateBR(isoDate: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
}

/** Retorna o estoque total somando todos os tamanhos do produto. */
export function getProductTotalStock(product: Product): number {
  return product.sizes.reduce((total, entry) => total + Math.max(0, entry.stock), 0);
}

/** Regra de negócio: produto é esgotado se todos os tamanhos estiverem com stock === 0. */
export function isProductSoldOut(product: Product): boolean {
  return product.sizes.every((entry) => entry.stock <= 0);
}

/** Retorna o estoque disponível para um tamanho específico. */
export function getStockForSize(product: Product, size: ProductSize): number {
  const entry = product.sizes.find((item) => item.size === size);
  return entry ? Math.max(0, entry.stock) : 0;
}

/** Retorna os tamanhos com pelo menos 1 unidade em estoque. */
export function getAvailableSizes(product: Product): ProductSize[] {
  return product.sizes.filter((entry) => entry.stock > 0).map((entry) => entry.size);
}
