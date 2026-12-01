import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownRight } from 'lucide-react';
import { ProductFilters } from '../components/product/ProductFilters';
import { ProductGrid } from '../components/product/ProductGrid';
import { QuickViewModal } from '../components/product/QuickViewModal';
import { useProducts } from '../hooks/useProducts';
import { ALL_PRODUCT_SIZES } from '../types/product';
import type { Product, ProductListFilters, ProductSize, ProductSortOption } from '../types/product';

/**
 * Página inicial (`/`) da ELLENGANTE.
 *
 * Responsabilidade:
 * - Exibir o banner editorial amplo (Hero);
 * - Sincronizar busca, categoria, tamanho, estoque e ordenação com a URL (`useSearchParams`);
 * - Integrar barra de filtros, vitrine progressiva (`ProductGrid`) e `QuickViewModal`.
 */

const VALID_SORTS: readonly ProductSortOption[] = ['newest', 'price_asc', 'price_desc'];

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Lê os filtros diretamente da URL para permitir compartilhamento e reload sem perda de estado
  const filters = useMemo<ProductListFilters>(() => {
    const rawSize = searchParams.get('tamanho') ?? '';
    const validSize = ALL_PRODUCT_SIZES.includes(rawSize as ProductSize)
      ? (rawSize as ProductSize)
      : '';

    const rawSort = searchParams.get('ordem') ?? 'newest';
    const validSort = VALID_SORTS.includes(rawSort as ProductSortOption)
      ? (rawSort as ProductSortOption)
      : 'newest';

    return {
      search: searchParams.get('q') ?? '',
      category: searchParams.get('categoria') ?? '',
      size: validSize,
      inStockOnly: searchParams.get('estoque') === '1',
      sort: validSort,
    };
  }, [searchParams]);

  const { products, isLoading, error, refetch } = useProducts(filters);

  function handleUpdateFilters(partial: Partial<ProductListFilters>) {
    const next = new URLSearchParams(searchParams);

    if ('search' in partial) {
      const value = partial.search?.trim();
      if (value) next.set('q', value);
      else next.delete('q');
    }

    if ('category' in partial) {
      const value = partial.category;
      if (value) next.set('categoria', value);
      else next.delete('categoria');
    }

    if ('size' in partial) {
      const value = partial.size;
      if (value) next.set('tamanho', value);
      else next.delete('tamanho');
    }

    if ('inStockOnly' in partial) {
      if (partial.inStockOnly) next.set('estoque', '1');
      else next.delete('estoque');
    }

    if ('sort' in partial) {
      if (partial.sort && partial.sort !== 'newest') next.set('ordem', partial.sort);
      else next.delete('ordem');
    }

    setSearchParams(next);
  }

  function handleResetFilters() {
    setSearchParams(new URLSearchParams());
  }

  return (
    <div>
      {/* Banner Editorial (Hero) */}
      <section className="relative w-full overflow-hidden bg-neutral-900">
        <div className="relative h-[56vh] min-h-[380px] max-h-[620px] w-full">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85"
            alt="Editorial ELLENGANTE — Coleção Essenciais Contemporâneos"
            className="h-full w-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />

          <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-neutral-200">
              Editorial 01 • Essenciais Atemporais
            </p>
            <h1 className="mt-2.5 max-w-xl text-3xl font-light tracking-tight text-white sm:text-5xl">
              Silhuetas puras para o guarda-roupa cotidiano.
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href="#vitrine"
                className="inline-flex h-11 items-center gap-2 bg-white px-6 text-xs font-medium uppercase tracking-[0.14em] text-[#111111] transition-colors hover:bg-neutral-200"
              >
                Explorar coleção
                <ArrowDownRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  handleUpdateFilters({ category: 'colecao-destaque' });
                  document.getElementById('vitrine')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex h-11 items-center border border-white/60 px-6 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-[#111111]"
              >
                Coleção Destaque
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Vitrine Principal */}
      <section id="vitrine" className="mx-auto max-w-7xl space-y-8 px-4 pt-12 sm:px-6 lg:px-8">
        <ProductFilters
          filters={filters}
          totalCount={products.length}
          onChange={handleUpdateFilters}
          onReset={handleResetFilters}
        />

        <ProductGrid
          products={products}
          isLoading={isLoading}
          error={error}
          activeSizeFilter={filters.size}
          onRetry={refetch}
          onResetFilters={handleResetFilters}
          onQuickView={setQuickViewProduct}
        />
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
