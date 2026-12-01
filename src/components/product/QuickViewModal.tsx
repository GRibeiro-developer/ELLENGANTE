import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import type { Product, ProductSize } from '../../types/product';
import {
  formatCurrency,
  formatDiscountLabel,
  getAvailableSizes,
  getStockForSize,
  isProductSoldOut,
} from '../../utils/formatCurrency';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

/**
 * Modal de Visualização Rápida (QuickViewModal).
 *
 * Responsabilidade:
 * - Permitir inspecionar galeria, preço e grade de tamanhos sem sair da vitrine;
 * - Bloquear tamanhos sem estoque e validar limite de quantidade em relação ao carrinho;
 * - Oferecer atalho direto para a página completa `/produto/:slug`.
 */

export interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addItem, getItemQuantity, openDrawer } = useCart();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    setActiveImageIndex(0);
    setQuantity(1);
    setFeedback(null);

    const available = getAvailableSizes(product);
    setSelectedSize(available.length === 1 ? available[0] : null);
  }, [product]);

  if (!product) return null;

  const soldOut = isProductSoldOut(product);
  const discountLabel = formatDiscountLabel(product.originalPrice, product.price);
  const currentImage = product.images[activeImageIndex] ?? product.images[0];

  const selectedSizeStock = selectedSize ? getStockForSize(product, selectedSize) : 0;
  const alreadyInCart = selectedSize ? getItemQuantity(product.id, selectedSize) : 0;
  const remainingAddable = Math.max(0, selectedSizeStock - alreadyInCart);

  function handleSelectSize(size: ProductSize) {
    setSelectedSize(size);
    setQuantity(1);
    setFeedback(null);
  }

  function handleAddToCart() {
    if (!product || soldOut) return;
    if (!selectedSize) {
      setFeedback('Selecione um tamanho antes de adicionar à sacola.');
      return;
    }

    const result = addItem(product, selectedSize, quantity);
    if (!result.ok) {
      setFeedback(result.message ?? 'Não foi possível adicionar esta quantidade.');
      return;
    }

    onClose();
    openDrawer();
  }

  return (
    <Modal isOpen={Boolean(product)} onClose={onClose} title={product.name}>
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* Galeria Esquerda */}
        <div className="flex flex-col bg-neutral-100">
          <div className="relative aspect-[3/4] w-full overflow-hidden">
            {currentImage && (
              <img
                src={currentImage.url}
                alt={currentImage.alt}
                className="h-full w-full object-cover"
              />
            )}

            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex((prev) =>
                      prev === 0 ? product.images.length - 1 : prev - 1,
                    )
                  }
                  aria-label="Foto anterior"
                  className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center bg-white/90 text-[#111111] hover:bg-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex((prev) =>
                      prev === product.images.length - 1 ? 0 : prev + 1,
                    )
                  }
                  aria-label="Próxima foto"
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center bg-white/90 text-[#111111] hover:bg-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-1.5 bg-white p-2">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={[
                    'aspect-[3/4] overflow-hidden border transition-opacity',
                    idx === activeImageIndex
                      ? 'border-[#111111] opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-100',
                  ].join(' ')}
                >
                  <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detalhes e Seleção Direita */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-5">
            <div className="space-y-2 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                  {product.categoryName}
                </span>
                {soldOut && <Badge variant="soldOut">Esgotado</Badge>}
                {!soldOut && discountLabel && <Badge variant="discount">{discountLabel}</Badge>}
              </div>
              <h2 className="text-lg font-medium leading-snug text-[#111111]">{product.name}</h2>
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <span
                  className="h-3 w-3 rounded-full border border-neutral-300"
                  style={{ backgroundColor: product.colorHex }}
                />
                <span>Cor: {product.colorName}</span>
                <span>•</span>
                <span>SKU {product.sku}</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-xl font-medium text-[#111111]">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-neutral-600">{product.description}</p>

            {/* Seletor de Tamanho */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#111111]">
                  Tamanho
                </span>
                {selectedSize && (
                  <span className="text-xs text-neutral-500">
                    {selectedSizeStock === 1
                      ? 'Última unidade em estoque'
                      : `${selectedSizeStock} unidades em estoque`}
                    {alreadyInCart > 0 ? ` (${alreadyInCart} na sacola)` : ''}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((entry) => {
                  const unavailable = entry.stock <= 0;
                  const isSelected = selectedSize === entry.size;

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      disabled={unavailable}
                      onClick={() => handleSelectSize(entry.size)}
                      className={[
                        'h-10 border text-xs font-medium uppercase transition-colors',
                        unavailable
                          ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 line-through'
                          : isSelected
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-neutral-300 bg-white text-[#111111] hover:border-[#111111]',
                      ].join(' ')}
                    >
                      {entry.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantidade + Botão Adicionar */}
            {!soldOut && (
              <div className="flex items-center gap-3 pt-1">
                <div className="inline-flex h-11 items-center border border-neutral-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    disabled={quantity <= 1}
                    aria-label="Diminuir quantidade"
                    className="flex h-full w-10 items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:text-neutral-300"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-xs font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedSize) {
                        setFeedback('Selecione um tamanho primeiro.');
                        return;
                      }
                      if (quantity >= remainingAddable) {
                        setFeedback(
                          `Limite de estoque atingido (${selectedSizeStock} un. no tamanho ${selectedSize}).`,
                        );
                        return;
                      }
                      setFeedback(null);
                      setQuantity((prev) => prev + 1);
                    }}
                    aria-label="Aumentar quantidade"
                    className="flex h-full w-10 items-center justify-center text-neutral-700 hover:bg-neutral-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  fullWidth
                  size="md"
                  disabled={Boolean(selectedSize && remainingAddable <= 0)}
                  onClick={handleAddToCart}
                >
                  {selectedSize && remainingAddable <= 0
                    ? 'Limite no carrinho'
                    : 'Adicionar à sacola'}
                </Button>
              </div>
            )}

            {soldOut && (
              <Button fullWidth size="md" disabled>
                esgotado
              </Button>
            )}

            {feedback && <p className="text-xs text-amber-700">{feedback}</p>}
          </div>

          <div className="mt-6 border-t border-neutral-200 pt-4">
            <Link
              to={`/produto/${product.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#111111] hover:underline"
            >
              Ver página completa da peça
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
