import { useCallback, useEffect, useState } from 'react';
import { productService } from '../services/productService';
import type { Product, ProductListFilters } from '../types/product';

/**
 * Hook de listagem do catálogo de produtos.
 *
 * Responsabilidade:
 * - Consumir `productService.listProducts(filters)` de forma assíncrona;
 * - Tratar estados de `isLoading`, `error` e `refetch`, prevenindo race conditions.
 */

interface UseProductsResult {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProducts(filters: ProductListFilters): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const { search, category, size, inStockOnly, sort } = filters;

  const refetch = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchCatalog() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await productService.listProducts({
          search,
          category,
          size,
          inStockOnly,
          sort,
        });
        if (!cancelled) {
          setProducts(data);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar o catálogo. Tente novamente.';
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchCatalog();

    return () => {
      cancelled = true;
    };
  }, [search, category, size, inStockOnly, sort, reloadTick]);

  return { products, isLoading, error, refetch };
}
