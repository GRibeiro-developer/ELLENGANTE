import { useState } from 'react';
import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import type { Product, ProductSize } from '../../types/product';
import {
  formatCurrency,
  formatDiscountLabel,
  getAvailableSizes,
  isProductSoldOut,
} from '../../utils/formatCurrency';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

/**
 * Card editorial de produto na vitrine.
 *
 * Responsabilidade:
 * - Exibir 3 a 5 fotos da variação de cor com troca no hover e controles discretos;
 * - Exibir selo de economia (`R$ X de desconto`) e preço original riscado;
 * - Acionar `Visualização rápida` ou compra direta respeitando disponibilidade/estoque.
 */

export interface ProductCardProps {
  product: Product;
  activeSizeFilter?: ProductSize | '';
  onQuickView: (product: Product) => void;
}

export function ProductCard({ product, activeSizeFilter = '', onQuickView }: ProductCardProps) {
  const { addItem, openDrawer } = useCart();
  const [imageIndex, setImageIndex] = useState(0);
  const [manualNav, setManualNav] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const images = product.images;
  const soldOut = isProductSoldOut(product);
  const discountLabel = formatDiscountLabel(product.originalPrice, product.price);
  const availableSizes = getAvailableSizes(product);

  const currentImage = images[imageIndex] ?? images[0];

  function handleMouseEnter() {
    if (!manualNav && images.length > 1) {
      setImageIndex(1);
    }
  }

  function handleMouseLeave() {
    setManualNav(false);
    setImageIndex(0);
  }

  function handlePrevImage(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setManualNav(true);
    setImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }

  function handleNextImage(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setManualNav(true);
    setImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }

  function handleSelectImage(event: MouseEvent<HTMLButtonElement>, idx: number) {
    event.preventDefault();
    event.stopPropagation();
    setManualNav(true);
    setImageIndex(idx);
  }

  function handleQuickBuy() {
    if (soldOut) return;
    setFeedback(null);

    // Se o usuário já filtrou por um tamanho disponível ou só resta 1 tamanho, adiciona diretamente
    const targetSize: ProductSize | null =
      activeSizeFilter && availableSizes.includes(activeSizeFilter)
        ? activeSizeFilter
        : availableSizes.length === 1
          ? availableSizes[0]
          : null;

    if (!targetSize) {
      onQuickView(product);
      return;
    }

    const result = addItem(product, targetSize, 1);
    if (!result.ok) {
      setFeedback(result.message ?? 'Limite de estoque atingido.');
      return;
    }

    openDrawer();
  }

  return (
    <article className="group flex flex-col">
      {/* Área da Fotografia */}
      <div
        className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Link to={`/produto/${product.slug}`} className="block h-full w-full">
          {currentImage && (
            <img
              src={currentImage.url}
              alt={currentImage.alt}
              loading="lazy"
              className={[
                'h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]',
                soldOut ? 'opacity-65 grayscale-[25%]' : '',
              ].join(' ')}
            />
          )}
        </Link>

        {/* Selos no canto superior esquerdo */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <Badge variant="soldOut">Esgotado</Badge>
          ) : (
            discountLabel && <Badge variant="discount">{discountLabel}</Badge>
          )}
          {!soldOut && availableSizes.length === 1 && (
            <Badge variant="neutral">Último tam. {availableSizes[0]}</Badge>
          )}
        </div>

        {/* Controles discretos de carrossel (3 a 5 fotos) */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="Foto anterior"
              className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center bg-white/85 text-[#111111] opacity-0 transition-opacity duration-200 hover:bg-white group-hover:opacity-100 max-sm:opacity-80"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label="Próxima foto"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center bg-white/85 text-[#111111] opacity-0 transition-opacity duration-200 hover:bg-white group-hover:opacity-100 max-sm:opacity-80"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            {/* Indicadores discretos das fotos */}
            <div className="absolute bottom-11 left-0 right-0 flex justify-center gap-1 px-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 max-sm:opacity-90">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={(event) => handleSelectImage(event, idx)}
                  aria-label={`Ver imagem ${idx + 1} de ${images.length}`}
                  className={[
                    'h-1 transition-all duration-200',
                    idx === imageIndex ? 'w-5 bg-[#111111]' : 'w-2 bg-white/75 hover:bg-white',
                  ].join(' ')}
                />
              ))}
            </div>
          </>
        )}

        {/* Botão Visualização Rápida */}
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="absolute bottom-0 left-0 right-0 flex h-9 items-center justify-center gap-1.5 bg-white/95 text-[10px] font-medium uppercase tracking-[0.14em] text-[#111111] opacity-0 transition-all duration-200 hover:bg-[#111111] hover:text-white group-hover:opacity-100 max-sm:opacity-95"
        >
          <Eye className="h-3.5 w-3.5" />
          Visualização rápida
        </button>
      </div>

      {/* Informações e Ação */}
      <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-neutral-300"
              style={{ backgroundColor: product.colorHex }}
              aria-hidden="true"
            />
            <span className="text-[10px] uppercase tracking-[0.12em] text-neutral-500">
              {product.categoryName}
            </span>
          </div>

          <Link
            to={`/produto/${product.slug}`}
            className="line-clamp-2 text-xs font-normal leading-snug text-[#111111] transition-colors hover:text-neutral-600 sm:text-sm"
          >
            {product.name}
          </Link>

          <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
            <span className="text-xs font-medium text-[#111111] sm:text-sm">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] text-neutral-400 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Button
            variant={soldOut ? 'secondary' : 'outline'}
            size="sm"
            fullWidth
            disabled={soldOut}
            onClick={handleQuickBuy}
          >
            {soldOut ? 'esgotado' : 'comprar'}
          </Button>
          {feedback && <p className="text-[11px] text-amber-700">{feedback}</p>}
        </div>
      </div>
    </article>
  );
}
