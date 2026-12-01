import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useCart } from '../context/CartContext';
import { FREE_SHIPPING_THRESHOLD } from '../services/orderService';
import { productService } from '../services/productService';
import type { Product, ProductSize } from '../types/product';
import {
  formatCurrency,
  formatDiscountLabel,
  getAvailableSizes,
  getStockForSize,
  isProductSoldOut,
} from '../utils/formatCurrency';

/**
 * Página de Detalhes do Produto (`/produto/:slug`).
 *
 * Responsabilidade:
 * - Buscar o produto exclusivamente via `productService.getProductBySlug`;
 * - Exibir galeria completa, descrição, composição, seletor de tamanho com estoque real;
 * - Travar a quantidade respeitando o estoque disponível somado ao que já está no carrinho.
 */

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem, getItemQuantity, openDrawer } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadProduct = useCallback(async () => {
    if (!slug) {
      setError('Peça não informada.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await productService.getProductBySlug(slug);
      setProduct(data);
      setActiveImageIndex(0);
      setQuantity(1);
      setFeedback(null);

      const available = getAvailableSizes(data);
      setSelectedSize(available.length === 1 ? available[0] : null);
    } catch (err) {
      setProduct(null);
      setError(err instanceof Error ? err.message : 'Não foi possível carregar esta peça.');
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadProduct]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-8 h-4 w-48" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Skeleton className="aspect-[3/4] w-full" />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
        <h1 className="text-lg font-medium text-[#111111]">Peça indisponível</h1>
        <p className="mt-1 text-sm text-neutral-500">{error ?? 'Produto não encontrado.'}</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={loadProduct}>
            Tentar novamente
          </Button>
          <Link to="/">
            <Button size="sm">Voltar para a loja</Button>
          </Link>
        </div>
      </div>
    );
  }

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

  function handleBuy() {
    if (!product || soldOut) return;
    if (!selectedSize) {
      setFeedback('Por favor, escolha um tamanho disponível antes de comprar.');
      return;
    }

    const result = addItem(product, selectedSize, quantity);
    if (!result.ok) {
      setFeedback(result.message ?? 'Limite de estoque atingido.');
      return;
    }

    setFeedback(null);
    openDrawer();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Navegação Breadcrumb */}
      <nav
        aria-label="Navegação estrutural"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-neutral-500"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1 transition-colors hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Shop
        </Link>
        <span>/</span>
        <Link
          to={`/?categoria=${product.categorySlug}`}
          className="transition-colors hover:text-[#111111]"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[#111111]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Galeria Completa */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
          {product.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible">
              {product.images.map((image, idx) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={[
                    'aspect-[3/4] w-16 shrink-0 overflow-hidden border bg-neutral-100 transition-opacity sm:w-full',
                    idx === activeImageIndex
                      ? 'border-[#111111] opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-100',
                  ].join(' ')}
                >
                  <img src={image.url} alt={image.alt} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-neutral-100">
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
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center bg-white/90 text-[#111111] hover:bg-white"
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
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center bg-white/90 text-[#111111] hover:bg-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Informações de Compra */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-2.5 border-b border-neutral-200 pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.14em] text-neutral-500">
                {product.categoryName}
              </span>
              {soldOut && <Badge variant="soldOut">Esgotado</Badge>}
              {!soldOut && discountLabel && <Badge variant="discount">{discountLabel}</Badge>}
            </div>

            <h1 className="text-2xl font-normal tracking-tight text-[#111111]">{product.name}</h1>

            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <span
                className="h-3 w-3 rounded-full border border-neutral-300"
                style={{ backgroundColor: product.colorHex }}
              />
              <span>Cor: {product.colorName}</span>
              <span>•</span>
              <span>SKU {product.sku}</span>
            </div>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-medium text-[#111111]">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500">
              ou em até 6x de {formatCurrency(product.price / 6)} sem juros no cartão
            </p>
          </div>

          {/* Seletor de Tamanho */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#111111]">
                Selecione o tamanho
              </span>
              {selectedSize ? (
                <span className="text-xs text-neutral-600">
                  {selectedSizeStock === 1
                    ? 'Apenas 1 unidade disponível'
                    : `${selectedSizeStock} unidades disponíveis`}
                  {alreadyInCart > 0 ? ` • ${alreadyInCart} na sacola` : ''}
                </span>
              ) : (
                <span className="text-xs text-neutral-400">Grade PP ao GG</span>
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
                      'flex h-12 flex-col items-center justify-center border text-xs font-medium uppercase transition-colors',
                      unavailable
                        ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 line-through'
                        : isSelected
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-neutral-300 bg-white text-[#111111] hover:border-[#111111]',
                    ].join(' ')}
                  >
                    <span>{entry.size}</span>
                    {!unavailable && (
                      <span
                        className={[
                          'text-[9px] font-normal normal-case',
                          isSelected ? 'text-neutral-300' : 'text-neutral-400',
                        ].join(' ')}
                      >
                        {entry.stock} un.
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantidade + Botão Comprar */}
          {!soldOut ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 items-center border border-neutral-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    disabled={quantity <= 1}
                    aria-label="Diminuir quantidade"
                    className="flex h-full w-11 items-center justify-center text-neutral-700 hover:bg-neutral-100 disabled:text-neutral-300"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedSize) {
                        setFeedback('Selecione um tamanho para definir a quantidade.');
                        return;
                      }
                      if (quantity >= remainingAddable) {
                        setFeedback(
                          `Limite de estoque atingido: máximo de ${selectedSizeStock} unidade(s) no tamanho ${selectedSize}.`,
                        );
                        return;
                      }
                      setFeedback(null);
                      setQuantity((prev) => prev + 1);
                    }}
                    aria-label="Aumentar quantidade"
                    className="flex h-full w-11 items-center justify-center text-neutral-700 hover:bg-neutral-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  fullWidth
                  size="lg"
                  disabled={Boolean(selectedSize && remainingAddable <= 0)}
                  onClick={handleBuy}
                >
                  {selectedSize && remainingAddable <= 0 ? 'limite no carrinho' : 'comprar'}
                </Button>
              </div>

              {feedback && <p className="text-xs text-amber-700">{feedback}</p>}
            </div>
          ) : (
            <Button fullWidth size="lg" disabled>
              esgotado
            </Button>
          )}

          {/* Descrição e Composição */}
          <div className="space-y-4 border-t border-neutral-200 pt-6 text-xs leading-relaxed text-neutral-600">
            <div>
              <h2 className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111]">
                Sobre a peça
              </h2>
              <p>{product.description}</p>
            </div>
            <div>
              <h2 className="mb-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111]">
                Composição e cuidado
              </h2>
              <p>{product.composition}</p>
            </div>
          </div>

          {/* Informações de Envio e Garantia */}
          <div className="space-y-3 border border-neutral-200 bg-white p-5 text-xs text-neutral-600">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <div>
                <p className="font-medium text-[#111111]">Envio para todo o Brasil</p>
                <p className="text-neutral-500">
                  Frete grátis em pedidos acima de {formatCurrency(FREE_SHIPPING_THRESHOLD)}. Postagem
                  em até 2 dias úteis após confirmação.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <div>
                <p className="font-medium text-[#111111]">Trocas e devoluções descomplicadas</p>
                <p className="text-neutral-500">
                  Primeira troca gratuita em até 30 dias corridos após o recebimento.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <div>
                <p className="font-medium text-[#111111]">Compra protegida ELLENGANTE</p>
                <p className="text-neutral-500">
                  Pagamento via Pix, Cartão de Crédito ou Boleto com acompanhamento do pedido.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
