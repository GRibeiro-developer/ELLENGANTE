import { SlidersHorizontal, X } from 'lucide-react';
import { ALL_PRODUCT_SIZES } from '../../types/product';
import type { ProductListFilters, ProductSize, ProductSortOption } from '../../types/product';

/**
 * Barra editorial de filtros e ordenação da vitrine.
 * Todas as alterações são delegadas à Home para sincronização imediata com a URL (`useSearchParams`).
 */

const CATEGORY_OPTIONS = [
  { slug: '', label: 'Todos' },
  { slug: 'colecao-destaque', label: 'Coleção Destaque' },
  { slug: 'camisetas', label: 'Camisetas' },
  { slug: 'blusas', label: 'Blusas' },
  { slug: 'acessorios', label: 'Acessórios' },
] as const;

export interface ProductFiltersProps {
  filters: ProductListFilters;
  totalCount: number;
  onChange: (next: Partial<ProductListFilters>) => void;
  onReset: () => void;
}

export function ProductFilters({ filters, totalCount, onChange, onReset }: ProductFiltersProps) {
  const activeCategory = filters.category ?? '';
  const activeSize = filters.size ?? '';
  const inStockOnly = Boolean(filters.inStockOnly);
  const sort = filters.sort ?? 'newest';

  const hasActiveFilters = Boolean(
    filters.search || activeCategory || activeSize || inStockOnly || sort !== 'newest',
  );

  return (
    <section
      aria-label="Filtros e ordenação de produtos"
      className="space-y-5 border-b border-neutral-200 pb-6"
    >
      {/* Linha 1: Categorias */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_OPTIONS.map((option) => {
            const isSelected = activeCategory === option.slug;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => onChange({ category: option.slug })}
                className={[
                  'px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors',
                  isSelected
                    ? 'bg-[#111111] text-white'
                    : 'bg-white text-neutral-600 border border-neutral-200 hover:border-[#111111] hover:text-[#111111]',
                ].join(' ')}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-neutral-500">
          {totalCount} {totalCount === 1 ? 'peça encontrada' : 'peças encontradas'}
        </p>
      </div>

      {/* Linha 2: Tamanho + Apenas em estoque + Ordenação */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          {/* Filtro de Tamanho */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Tamanho:
            </span>
            <button
              type="button"
              onClick={() => onChange({ size: '' })}
              className={[
                'h-8 px-2.5 text-[11px] uppercase tracking-[0.08em] border transition-colors',
                activeSize === ''
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-[#111111]',
              ].join(' ')}
            >
              Todos
            </button>
            {ALL_PRODUCT_SIZES.map((size) => {
              const isSelected = activeSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onChange({ size: (isSelected ? '' : size) as ProductSize | '' })}
                  className={[
                    'h-8 min-w-8 px-2 text-[11px] font-medium uppercase border transition-colors',
                    isSelected
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#111111]',
                  ].join(' ')}
                >
                  {size}
                </button>
              );
            })}
          </div>

          {/* Apenas em estoque */}
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-700">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(event) => onChange({ inStockOnly: event.target.checked })}
              className="h-4 w-4 accent-[#111111]"
            />
            <span>Apenas em estoque</span>
          </label>
        </div>

        {/* Ordenação + Limpar */}
        <div className="flex flex-wrap items-center gap-3">
          {filters.search && (
            <span className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-2.5 py-1 text-xs text-neutral-700">
              Busca: “{filters.search}”
              <button
                type="button"
                onClick={() => onChange({ search: '' })}
                aria-label="Remover termo de busca"
                className="text-neutral-400 hover:text-[#111111]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs uppercase tracking-[0.1em] text-neutral-500 underline underline-offset-4 transition-colors hover:text-[#111111]"
            >
              Limpar filtros
            </button>
          )}

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="text-[11px] uppercase tracking-[0.12em] text-neutral-500"
            >
              Ordenar:
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(event) => onChange({ sort: event.target.value as ProductSortOption })}
              className="h-9 border border-neutral-300 bg-white px-3 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="newest">Novidades</option>
              <option value="price_asc">Menor preço</option>
              <option value="price_desc">Maior preço</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}
