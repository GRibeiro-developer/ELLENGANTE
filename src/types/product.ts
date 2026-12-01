/**
 * Contratos de domínio para Produtos e Estoque da ELLENGANTE.
 * Estruturados de forma relacional (1:N) para facilitar o futuro mapeamento
 * para tabelas Oracle SQL: PRODUCTS, PRODUCT_IMAGES e PRODUCT_SIZE_STOCK.
 */

export type ProductSize = 'PP' | 'P' | 'M' | 'G' | 'GG';

export const ALL_PRODUCT_SIZES: readonly ProductSize[] = ['PP', 'P', 'M', 'G', 'GG'] as const;

export type ProductCategorySlug =
  | 'colecao-destaque'
  | 'camisetas'
  | 'blusas'
  | 'acessorios';

export interface ProductCategory {
  slug: ProductCategorySlug;
  name: string;
  description: string;
}

/** Tabela relacional equivalente: PRODUCT_IMAGES */
export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  alt: string;
  sortOrder: number;
}

/** Tabela relacional equivalente: PRODUCT_SIZE_STOCK (UK: product_id + size) */
export interface ProductSizeStock {
  id: string;
  productId: string;
  size: ProductSize;
  stock: number;
}

/** Tabela relacional equivalente: PRODUCTS (cada variação de cor é um registro/SKU próprio) */
export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  colorName: string;
  colorHex: string;
  categorySlug: ProductCategorySlug;
  categoryName: string;
  description: string;
  composition: string;
  price: number;
  originalPrice: number | null;
  isFeatured: boolean;
  createdAt: string;
  images: ProductImage[];
  sizes: ProductSizeStock[];
}

export type ProductSortOption = 'newest' | 'price_asc' | 'price_desc';

export interface ProductListFilters {
  search?: string;
  category?: string;
  size?: ProductSize | '';
  inStockOnly?: boolean;
  sort?: ProductSortOption;
}
