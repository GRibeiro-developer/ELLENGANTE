import { INITIAL_MOCK_PRODUCTS, MOCK_CATEGORIES } from '../data/mockProducts';
import type {
  Product,
  ProductCategory,
  ProductListFilters,
  ProductSize,
} from '../types/product';
import { isProductSoldOut } from '../utils/formatCurrency';
import { ApiError, USE_MOCK, apiClient, simulateNetworkDelay } from './apiClient';

/**
 * Camada de serviço de Produtos e Categorias.
 *
 * Responsabilidade:
 * - Isolar componentes e páginas da origem dos dados (mock vs. API REST);
 * - Manter o estoque mockado sincronizado em localStorage para que pedidos
 *   finalizados abatam corretamente as quantidades disponíveis.
 */

const MOCK_PRODUCTS_STORAGE_KEY = 'ellengante_mock_products_v1';

function cloneProducts(products: Product[]): Product[] {
  return products.map((product) => ({
    ...product,
    images: product.images.map((image) => ({ ...image })),
    sizes: product.sizes.map((size) => ({ ...size })),
  }));
}

/** Lê o catálogo mockado atual (com estoque atualizado após compras simuladas). */
export function getMockProductsStore(): Product[] {
  try {
    const raw = localStorage.getItem(MOCK_PRODUCTS_STORAGE_KEY);
    if (!raw) {
      const seeded = cloneProducts(INITIAL_MOCK_PRODUCTS);
      localStorage.setItem(MOCK_PRODUCTS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Product[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = cloneProducts(INITIAL_MOCK_PRODUCTS);
      localStorage.setItem(MOCK_PRODUCTS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return cloneProducts(INITIAL_MOCK_PRODUCTS);
  }
}

export function saveMockProductsStore(products: Product[]): void {
  try {
    localStorage.setItem(MOCK_PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Ignora falha de quota em modo privado do navegador
  }
}

/**
 * Abate temporariamente o estoque no mock local ao confirmar um pedido.
 * Valida antes de persistir para evitar estoque negativo.
 */
export function decrementMockProductStock(
  items: Array<{ productId: string; size: ProductSize; quantity: number }>,
): Product[] {
  const products = getMockProductsStore();

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      throw new ApiError(404, `Produto não encontrado (${item.productId}).`, 'PRODUCT_NOT_FOUND');
    }

    const sizeEntry = product.sizes.find((s) => s.size === item.size);
    if (!sizeEntry || sizeEntry.stock < item.quantity) {
      const available = sizeEntry?.stock ?? 0;
      throw new ApiError(
        409,
        `Estoque insuficiente para "${product.name}" (tam. ${item.size}). Disponível: ${available}.`,
        'OUT_OF_STOCK',
      );
    }
  }

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    const sizeEntry = product?.sizes.find((s) => s.size === item.size);
    if (sizeEntry) {
      sizeEntry.stock = Math.max(0, sizeEntry.stock - item.quantity);
    }
  }

  saveMockProductsStore(products);
  return products;
}

export const productService = {
  /** Lista produtos aplicando busca, categoria, tamanho, disponibilidade e ordenação. */
  async listProducts(filters: ProductListFilters = {}): Promise<Product[]> {
    if (!USE_MOCK) {
      return apiClient.get<Product[]>('/products', {
        params: {
          search: filters.search?.trim() || undefined,
          category:
            filters.category && filters.category !== 'todos' ? filters.category : undefined,
          size: filters.size || undefined,
          inStockOnly: filters.inStockOnly ? 'true' : undefined,
          sort: filters.sort || 'newest',
        },
      });
    }

    await simulateNetworkDelay();

    let result = getMockProductsStore();

    if (filters.category && filters.category !== 'todos') {
      result = result.filter((product) => product.categorySlug === filters.category);
    }

    if (filters.search && filters.search.trim().length > 0) {
      const query = filters.search.trim().toLowerCase();
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.colorName.toLowerCase().includes(query) ||
          product.categoryName.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.sku.toLowerCase().includes(query),
      );
    }

    if (filters.size) {
      result = result.filter((product) =>
        product.sizes.some((entry) => entry.size === filters.size && entry.stock > 0),
      );
    }

    if (filters.inStockOnly) {
      result = result.filter((product) => !isProductSoldOut(product));
    }

    const sortBy = filters.sort || 'newest';
    result = [...result].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  },

  /** Busca os detalhes completos de uma peça pelo slug da URL. */
  async getProductBySlug(slug: string): Promise<Product> {
    if (!USE_MOCK) {
      return apiClient.get<Product>(`/products/${encodeURIComponent(slug)}`);
    }

    await simulateNetworkDelay();

    const products = getMockProductsStore();
    const product = products.find((item) => item.slug === slug);

    if (!product) {
      throw new ApiError(404, 'Peça não encontrada no catálogo ELLENGANTE.', 'PRODUCT_NOT_FOUND');
    }

    return product;
  },

  /** Retorna a lista oficial de categorias da loja. */
  async getCategories(): Promise<ProductCategory[]> {
    if (!USE_MOCK) {
      return apiClient.get<ProductCategory[]>('/categories');
    }

    await simulateNetworkDelay(150, 250);
    return [...MOCK_CATEGORIES];
  },
};
