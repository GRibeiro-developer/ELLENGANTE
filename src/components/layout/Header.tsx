import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, Menu, Search, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useDebounce } from '../../hooks/useDebounce';

/**
 * Cabeçalho fixo da ELLENGANTE.
 *
 * Responsabilidade:
 * - Navegação editorial principal (Shop, Categorias, Mais);
 * - Busca sincronizada com o parâmetro `?q=` da URL;
 * - Acesso à conta do cliente (Login / nome do usuário) e abertura do CartDrawer.
 */

const CATEGORY_LINKS = [
  { label: 'Todos', slug: '' },
  { label: 'Coleção Destaque', slug: 'colecao-destaque' },
  { label: 'Camisetas', slug: 'camisetas' },
  { label: 'Blusas', slug: 'blusas' },
  { label: 'Acessórios', slug: 'acessorios' },
] as const;

const MORE_LINKS = [
  { label: 'Contato', to: '/institucional/contato' },
  { label: 'Envio e Devoluções', to: '/institucional/envio-e-devolucoes' },
  { label: 'Política da Loja', to: '/institucional/politica-da-loja' },
  { label: 'Métodos de pagamento', to: '/institucional/metodos-de-pagamento' },
] as const;

export function Header() {
  const { user, isAuthenticated } = useAuth();
  const { totalItems, openDrawer } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(urlQuery);
  const [isSearchOpen, setIsSearchOpen] = useState(Boolean(urlQuery));
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 350);
  const isFirstMount = useRef(true);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  // Sincroniza o input quando a URL mudar externamente (ex.: botão voltar ou limpar filtros)
  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  // Sincroniza a busca digitada com a URL (`?q=...`)
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const trimmed = debouncedSearch.trim();
    if (trimmed === urlQuery) return;

    if (location.pathname === '/') {
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set('q', trimmed);
      } else {
        next.delete('q');
      }
      setSearchParams(next, { replace: true });
    } else if (trimmed) {
      navigate(`/?q=${encodeURIComponent(trimmed)}`);
    }
  }, [debouncedSearch, location.pathname, navigate, searchParams, setSearchParams, urlQuery]);

  // Fecha dropdowns ao clicar fora
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target as Node)) {
        setIsCategoriesOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setIsMoreOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Fecha menu mobile ao navegar
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsCategoriesOpen(false);
    setIsMoreOpen(false);
  }, [location.pathname, location.search]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    if (location.pathname === '/') {
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set('q', trimmed);
      } else {
        next.delete('q');
      }
      setSearchParams(next);
    } else {
      navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
    }
  }

  function handleSelectCategory(slug: string) {
    setIsCategoriesOpen(false);
    setIsMobileMenuOpen(false);

    if (location.pathname === '/') {
      const next = new URLSearchParams(searchParams);
      if (slug) {
        next.set('categoria', slug);
      } else {
        next.delete('categoria');
      }
      setSearchParams(next);
      return;
    }

    navigate(slug ? `/?categoria=${encodeURIComponent(slug)}` : '/');
  }

  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Esquerda: Menu Mobile + Navegação Desktop */}
        <div className="flex flex-1 items-center gap-6">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center text-[#111111] lg:hidden"
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navegação principal">
            <Link
              to="/"
              className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-700 transition-colors hover:text-[#111111]"
            >
              Shop
            </Link>

            {/* Dropdown Categorias */}
            <div className="relative" ref={categoriesRef}>
              <button
                type="button"
                onClick={() => {
                  setIsCategoriesOpen((prev) => !prev);
                  setIsMoreOpen(false);
                }}
                aria-expanded={isCategoriesOpen}
                className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-neutral-700 transition-colors hover:text-[#111111]"
              >
                Categorias
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isCategoriesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isCategoriesOpen && (
                <div className="absolute left-0 top-full mt-3 w-52 border border-neutral-200 bg-white py-2 shadow-lg">
                  {CATEGORY_LINKS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleSelectCategory(item.slug)}
                      className="flex w-full items-center justify-between px-4 py-2 text-left text-xs uppercase tracking-[0.1em] text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-[#111111]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dropdown Mais */}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => {
                  setIsMoreOpen((prev) => !prev);
                  setIsCategoriesOpen(false);
                }}
                aria-expanded={isMoreOpen}
                className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-neutral-700 transition-colors hover:text-[#111111]"
              >
                Mais
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isMoreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isMoreOpen && (
                <div className="absolute left-0 top-full mt-3 w-56 border border-neutral-200 bg-white py-2 shadow-lg">
                  {MORE_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block px-4 py-2 text-xs uppercase tracking-[0.1em] text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-[#111111]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Centro: Logotipo Tipográfico ELLENGANTE */}
        <Link
          to="/"
          className="text-center text-base font-medium uppercase tracking-[0.32em] text-[#111111] transition-opacity hover:opacity-75 sm:text-lg"
          aria-label="ELLENGANTE — Página inicial"
        >
          ELLENGANTE
        </Link>

        {/* Direita: Busca + Login/Conta + Carrinho */}
        <div className="flex flex-1 items-center justify-end gap-3 sm:gap-5">
          {/* Busca Desktop */}
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar peças..."
              aria-label="Buscar peças no catálogo"
              className="h-9 w-40 border-b border-neutral-300 bg-transparent pl-8 pr-6 text-xs text-[#111111] placeholder:text-neutral-400 transition-all duration-200 focus:w-56 focus:border-[#111111] focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Limpar busca"
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-[#111111]"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </form>

          {/* Botão Busca Mobile */}
          <button
            type="button"
            onClick={() => setIsSearchOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center text-[#111111] md:hidden"
            aria-label="Alternar busca"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Login ou Nome do Usuário */}
          <Link
            to={isAuthenticated ? '/minha-conta' : '/login'}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-neutral-700 transition-colors hover:text-[#111111]"
          >
            <UserIcon className="h-4 w-4" />
            <span className="hidden sm:inline">{isAuthenticated ? firstName : 'Login'}</span>
          </Link>

          {/* Carrinho com Badge Dinâmico */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir carrinho (${totalItems} itens)`}
            className="relative inline-flex h-9 items-center gap-1.5 px-1 text-[#111111] transition-opacity hover:opacity-75"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#111111] px-1.5 text-[10px] font-medium text-white">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Barra de Busca Mobile Expansível */}
      {isSearchOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar blusas, camisetas, cores..."
              aria-label="Buscar peças no catálogo"
              className="h-10 w-full border border-neutral-300 bg-[#FAFAFA] pl-9 pr-9 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      )}

      {/* Menu Mobile */}
      {isMobileMenuOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-5 lg:hidden">
          <div className="space-y-4">
            <Link
              to="/"
              className="block text-xs font-medium uppercase tracking-[0.14em] text-[#111111]"
            >
              Shop
            </Link>

            <div className="space-y-2 border-t border-neutral-100 pt-3">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                Categorias
              </p>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORY_LINKS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSelectCategory(item.slug)}
                    className="py-1.5 text-left text-xs uppercase tracking-[0.1em] text-neutral-700 hover:text-[#111111]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-neutral-100 pt-3">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                Mais
              </p>
              <div className="flex flex-col gap-2">
                {MORE_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="text-xs uppercase tracking-[0.1em] text-neutral-700 hover:text-[#111111]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-100 pt-3">
              <Link
                to={isAuthenticated ? '/minha-conta' : '/login'}
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#111111]"
              >
                <UserIcon className="h-4 w-4" />
                {isAuthenticated ? `Minha Conta (${firstName})` : 'Entrar / Cadastrar'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
