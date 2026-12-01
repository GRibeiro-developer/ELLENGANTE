import { useEffect, useState } from 'react';
import { AlertCircle, SearchX } from 'lucide-react';
import type { Product, ProductSize } from '../../types/product';
import { Button } from '../ui/Button';
import { ProductCardSkeleton } from '../ui/Skeleton';
import { ProductCard } from './ProductCard';

/**
 * Grade responsiva da vitrine (2 colunas no celular, 4 colunas no desktop)
 * com carregamento progressivo em lotes de 8 peças e tratamento de loading/empty/error.
 */

const PAGE_BATCH_SIZE = 8;

export interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  activeSizeFilter?: ProductSize | '';
  onRetry: () => void;
  onResetFilters: () => void;
  onQuickView: (product: Product) => void;
}

export function ProductGrid({
  products,
  isLoading,
  error,
  activeSizeFilter = '',
  onRetry,
  onResetFilters,
  onQuickView,
}: ProductGridProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);

  // Reinicia a paginação progressiva sempre que o resultado filtrado mudar
  useEffect(() => {
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [products]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
        {Array.from({ length: PAGE_BATCH_SIZE }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center border border-neutral-200 bg-white px-6 py-16 text-center">
        <AlertCircle className="mb-3 h-7 w-7 text-neutral-400" />
        <h3 className="text-sm font-medium text-[#111111]">
          Não foi possível carregar as peças
        </h3>
        <p className="mt-1 max-w-md text-xs text-neutral-500">{error}</p>
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center border border-neutral-200 bg-white px-6 py-16 text-center">
        <SearchX className="mb-3 h-7 w-7 text-neutral-400" />
        <h3 className="text-sm font-medium text-[#111111]">Nenhum produto encontrado</h3>
        <p className="mt-1 max-w-md text-xs text-neutral-500">
          Nenhuma peça corresponde aos filtros aplicados. Tente ajustar o tamanho, a categoria ou o
          termo de busca.
        </p>
        <Button variant="outline" size="sm" className="mt-5" onClick={onResetFilters}>
          Ver todo o catálogo
        </Button>
      </div>
    );
  }

  const visibleProducts = products.slice(0, visibleCount);
  const remainingCount = Math.max(0, products.length - visibleProducts.length);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            activeSizeFilter={activeSizeFilter}
            onQuickView={onQuickView}
          />
        ))}
      </div>

      {remainingCount > 0 && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500">
            Exibindo {visibleProducts.length} de {products.length} peças
          </p>
          <Button
            variant="outline"
            size="md"
            onClick={() => setVisibleCount((prev) => prev + PAGE_BATCH_SIZE)}
          >
            Ver mais ({Math.min(PAGE_BATCH_SIZE, remainingCount)} de {remainingCount} restantes)
          </Button>
        </div>
      )}
    </div>
  );
}
