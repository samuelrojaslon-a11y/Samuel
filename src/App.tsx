import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Link2,
  MessageCircle,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AromaRecommenderModal } from './components/AromaRecommenderModal';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { PerfumeCard } from './components/PerfumeCard';
import { PerfumeDetailModal } from './components/PerfumeDetailModal';
import { PerfumeImage } from './components/PerfumeImage';
import {
  BRANDS,
  CATEGORIES,
  DEFAULT_SELLER_CONFIG,
  GENDERS,
  OCCASIONS,
  OLFACTORY_FAMILIES,
  PERFUMES,
} from './data/perfumes';
import type {
  CartItem,
  CatalogFilters,
  OlfactoryFamily,
  Perfume,
  PerfumeCategory,
  PerfumeGender,
  PerfumeOccasion,
  SellerConfig,
} from './types/perfume';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  calculateCartCount,
  filterPerfumes,
  formatCOP,
  formatDisplayPhone,
  normalizePhoneForWhatsApp,
} from './utils/catalogLogic';

const INITIAL_FILTERS: CatalogFilters = {
  query: '',
  categoria: 'Todas',
  genero: 'Todos',
  familia: 'Todas',
  marca: 'Todas',
  presupuesto: 'Todos',
  ocasion: 'Todas',
  orden: 'destacados',
};

const PAGE_SIZE = 36;
const CART_STORAGE_KEY = 'delirium_perfumes_cart_v1';

const HERO_SPOTLIGHT_SLUGS = [
  'lattafa-khamrah-eau-de-parfum',
  'carolina-herrera-good-girl-eau-de-parfum',
  'dior-sauvage-eau-de-parfum',
  'armaf-club-de-nuit-intense-man-edt',
];

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { id: number; cantidad: number }[];
    if (!Array.isArray(parsed)) return [];
    const byId = new Map(PERFUMES.map((p) => [p.id, p]));
    return parsed
      .map((entry) => {
        const perfume = byId.get(entry.id);
        if (!perfume || entry.cantidad <= 0) return null;
        return { perfume, cantidad: entry.cantidad };
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function getInitialSeller(): SellerConfig {
  const params = new URLSearchParams(window.location.search);
  const waParam = params.get('wa');
  const vendedorParam = params.get('vendedor');
  return {
    vendedor: vendedorParam?.trim() || DEFAULT_SELLER_CONFIG.vendedor,
    whatsapp: waParam ? normalizePhoneForWhatsApp(waParam) : DEFAULT_SELLER_CONFIG.whatsapp,
    ciudadOrigen: DEFAULT_SELLER_CONFIG.ciudadOrigen,
  };
}

export default function App() {
  const [seller] = useState<SellerConfig>(getInitialSeller);
  const [filters, setFilters] = useState<CatalogFilters>(INITIAL_FILTERS);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [recommenderOpen, setRecommenderOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [copiedLink, setCopiedLink] = useState(false);
  const catalogRef = useRef<HTMLElement | null>(null);

  // Open specific perfume if linked via ?perfume=slug
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('perfume');
    if (slug) {
      const match = PERFUMES.find((p) => p.slug === slug);
      if (match) setSelectedPerfume(match);
    }
  }, []);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      const compact = cartItems.map((c) => ({ id: c.perfume.id, cantidad: c.cantidad }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const filteredPerfumes = useMemo(() => filterPerfumes(PERFUMES, filters), [filters]);

  const visiblePerfumes = useMemo(
    () => filteredPerfumes.slice(0, visibleCount),
    [filteredPerfumes, visibleCount]
  );

  const heroSpotlights = useMemo(() => {
    const bySlug = new Map(PERFUMES.map((p) => [p.slug, p]));
    return HERO_SPOTLIGHT_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (p): p is Perfume => Boolean(p)
    );
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of PERFUMES) {
      counts[p.categoria] = (counts[p.categoria] || 0) + 1;
    }
    return counts;
  }, []);

  const cartQtyMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cartItems) {
      map.set(item.perfume.id, item.cantidad);
    }
    return map;
  }, [cartItems]);

  const totalCartCount = useMemo(() => calculateCartCount(cartItems), [cartItems]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.query.trim()) n++;
    if (filters.categoria !== 'Todas') n++;
    if (filters.genero !== 'Todos') n++;
    if (filters.familia !== 'Todas') n++;
    if (filters.marca !== 'Todas') n++;
    if (filters.presupuesto !== 'Todos') n++;
    if (filters.ocasion !== 'Todas') n++;
    return n;
  }, [filters]);

  const updateFilters = (patch: Partial<CatalogFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setVisibleCount(PAGE_SIZE);
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setVisibleCount(PAGE_SIZE);
  };

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCategoryPick = (cat: PerfumeCategory) => {
    updateFilters({
      categoria: filters.categoria === cat ? 'Todas' : cat,
    });
    scrollToCatalog();
  };

  const handleFamilyPick = (fam: OlfactoryFamily) => {
    updateFilters({
      familia: filters.familia === fam ? 'Todas' : fam,
    });
    scrollToCatalog();
  };

  const handleAddToCart = (perfume: Perfume) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.perfume.id === perfume.id);
      if (existing) {
        return prev.map((i) =>
          i.perfume.id === perfume.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { perfume, cantidad: 1 }];
    });
  };

  const handleUpdateQty = (perfumeId: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.perfume.id === perfumeId ? { ...i, cantidad: i.cantidad + delta } : i
        )
        .filter((i) => i.cantidad > 0)
    );
  };

  const handleRemoveFromCart = (perfumeId: number) => {
    setCartItems((prev) => prev.filter((i) => i.perfume.id !== perfumeId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleCopyCatalogLink = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2400);
  };

  const generalWhatsAppUrl = buildWhatsAppUrl(
    seller.whatsapp,
    buildGeneralWhatsAppMessage(seller.vendedor)
  );

  return (
    <div id="inicio" className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#171614]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#EAE6DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            className="font-editorial text-2xl sm:text-[26px] font-semibold tracking-tight text-[#171614] whitespace-nowrap shrink-0"
          >
            Delirium Perfumería
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#59544D]"
          >
            <a
              href="#catalogo"
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0"
            >
              Catálogo
            </a>
            <a
              href="#categorias"
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0"
            >
              Categorías
            </a>
            <button
              type="button"
              onClick={() => setRecommenderOpen(true)}
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0"
            >
              Asesor de aroma
            </button>
            <a
              href="#como-pedir"
              className="hover:text-[#171614] transition-colors whitespace-nowrap shrink-0"
            >
              Cómo pedir
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir mi pedido con ${totalCartCount} perfumes`}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[#171614] text-white text-xs sm:text-sm font-medium hover:bg-[#2F2D29] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D3F]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mi pedido</span>
              {totalCartCount > 0 && (
                <span className="ml-0.5 tabular-nums font-semibold">({totalCartCount})</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Storefront Hero */}
        <section className="border-b border-[#EAE6DE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <p className="text-xs sm:text-sm text-[#8F6D3F] font-medium tracking-wide">
                  Catálogo Oficial · 473 referencias disponibles · 95 casas perfumistas
                </p>

                <h1 className="mt-3 text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.06] tracking-tight text-[#171614] [text-wrap:balance]">
                  Elige tu próximo perfume con fotos reales y notas claras.
                </h1>

                <p className="mt-4 text-sm sm:text-base text-[#59544D] leading-relaxed max-w-xl">
                  Explora perfumería árabe, de diseñador y nicho con precios actualizados, pirámide
                  olfativa completa y pedido directo por WhatsApp al{' '}
                  <span className="font-medium text-[#171614] tabular-nums">
                    {formatDisplayPhone(seller.whatsapp)}
                  </span>
                  .
                </p>

                {/* Quick Search Right Above the Fold */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    scrollToCatalog();
                  }}
                  className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-xl"
                >
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#8C8479] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <label htmlFor="hero-search" className="sr-only">
                      Buscar perfume por nombre, marca o aroma
                    </label>
                    <input
                      id="hero-search"
                      type="search"
                      value={filters.query}
                      onChange={(e) => updateFilters({ query: e.target.value })}
                      placeholder="Buscar perfume, marca o nota (ej: Khamrah, vainilla, Dior, oud)..."
                      className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-[#D8D1C5] text-sm text-[#171614] placeholder:text-[#8C8479] focus:outline-none focus:border-[#8F6D3F]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#171614] text-white text-sm font-medium hover:bg-[#2F2D29] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Ver catálogo</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#59544D]">
                  <button
                    type="button"
                    onClick={() => setRecommenderOpen(true)}
                    className="inline-flex items-center gap-1.5 font-medium text-[#171614] underline underline-offset-4 decoration-[#C4B8A5] hover:decoration-[#171614] transition-colors"
                  >
                    <Compass className="w-4 h-4 text-[#8F6D3F]" aria-hidden="true" />
                    <span>¿No sabes cuál regalar? Abrir asesor de aroma</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyCatalogLink}
                    className="inline-flex items-center gap-1.5 font-medium text-[#59544D] hover:text-[#171614] transition-colors"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                        <span className="text-[#15803D]">Enlace copiado para WhatsApp</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-4 h-4" aria-hidden="true" />
                        <span>Copiar enlace para compartir</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Curated 2x2 Real Bottle Showcase */}
              <div className="lg:col-span-6">
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  {heroSpotlights.map((perfume) => (
                    <button
                      key={perfume.id}
                      type="button"
                      onClick={() => setSelectedPerfume(perfume)}
                      aria-label={`Ver ${perfume.nombre} — ${formatCOP(perfume.precio)}`}
                      className="group text-left bg-white border border-[#EAE6DE] rounded-xl p-3.5 sm:p-4 transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D6CFC2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D3F]"
                    >
                      <div className="aspect-[4/3.6] flex items-center justify-center p-2">
                        <PerfumeImage
                          src={perfume.imagenUrl}
                          alt={perfume.nombre}
                          brand={perfume.marca}
                          priority
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="mt-2.5 pt-2.5 border-t border-[#F2EFE9]">
                        <p className="text-[11px] text-[#8F6D3F] uppercase tracking-wider font-medium truncate">
                          {perfume.marca}
                          <span className="hidden sm:inline"> · {perfume.familiaOlfativa}</span>
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-[#171614] line-clamp-1 mt-0.5">
                          {perfume.nombre}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-[#171614] tabular-nums mt-1">
                          {formatCOP(perfume.precio)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Logical Categories & Olfactory Families */}
        <section id="categorias" className="scroll-mt-20 border-b border-[#EAE6DE] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#171614]">
                  Explora por categoría o familia olfativa
                </h2>
                <p className="text-xs sm:text-sm text-[#6B655D] mt-1">
                  Toca una colección o estilo de aroma para filtrar el catálogo al instante.
                </p>
              </div>
              <span className="text-xs text-[#7A736A] tabular-nums">
                Precios desde {formatCOP(140000)} COP
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {CATEGORIES.map((cat) => {
                const isActive = filters.categoria === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryPick(cat.id)}
                    aria-pressed={isActive}
                    className={`text-left p-4 sm:p-5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D3F] ${
                      isActive
                        ? 'bg-[#171614] border-[#171614] text-white'
                        : 'bg-[#FAF9F6] border-[#EAE6DE] text-[#171614] hover:border-[#C4B8A5]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm sm:text-base font-semibold">{cat.label}</span>
                      <span
                        className={`text-xs tabular-nums shrink-0 ${
                          isActive ? 'text-[#D6CFC2]' : 'text-[#8F6D3F]'
                        }`}
                      >
                        {categoryCounts[cat.id] || 0}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed line-clamp-2 ${
                        isActive ? 'text-[#D6CFC2]' : 'text-[#6B655D]'
                      }`}
                    >
                      {cat.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Olfactory Family Quick Selector */}
            <div className="mt-5 pt-5 border-t border-[#F0ECE4]">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <span className="text-xs font-medium text-[#6B655D] whitespace-nowrap shrink-0 pr-1">
                  Aromas:
                </span>
                <button
                  type="button"
                  onClick={() => updateFilters({ familia: 'Todas' })}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filters.familia === 'Todas'
                      ? 'bg-[#171614] text-white'
                      : 'bg-[#FAF9F6] border border-[#EAE6DE] text-[#3D3A35] hover:border-[#8F6D3F]'
                  }`}
                >
                  Todos los aromas
                </button>
                {OLFACTORY_FAMILIES.map((fam) => {
                  const active = filters.familia === fam.id;
                  return (
                    <button
                      key={fam.id}
                      type="button"
                      onClick={() => handleFamilyPick(fam.id)}
                      title={fam.cue}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#171614] text-white'
                          : 'bg-[#FAF9F6] border border-[#EAE6DE] text-[#3D3A35] hover:border-[#8F6D3F]'
                      }`}
                    >
                      {fam.short}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Complete Interactive Catalog Grid (All 473 References) */}
        <section
          id="catalogo"
          ref={catalogRef}
          className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#171614]">
                Catálogo completo
              </h2>
              <p className="text-xs sm:text-sm text-[#6B655D] mt-1 tabular-nums">
                {filteredPerfumes.length === PERFUMES.length
                  ? `${PERFUMES.length} referencias disponibles · Toca cualquier perfume para ver sus notas completas`
                  : `${filteredPerfumes.length} de ${PERFUMES.length} referencias coinciden con tu búsqueda`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRecommenderOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-white border border-[#DCD6CB] text-xs font-medium text-[#171614] hover:border-[#8F6D3F] transition-colors whitespace-nowrap"
              >
                <Compass className="w-4 h-4 text-[#8F6D3F]" aria-hidden="true" />
                <span>Asesor de aroma</span>
              </button>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium text-[#8F6D3F] hover:bg-[#EFECE5] transition-colors whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Limpiar ({activeFilterCount})</span>
                </button>
              )}
            </div>
          </div>

          {/* Fast Search + Filter Bar */}
          <div className="bg-white border border-[#EAE6DE] rounded-xl p-3.5 sm:p-4 mb-6 space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#8C8479] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-search" className="sr-only">
                  Buscar en las 473 referencias de perfumes
                </label>
                <input
                  id="catalog-search"
                  type="text"
                  value={filters.query}
                  onChange={(e) => updateFilters({ query: e.target.value })}
                  placeholder="Busca por perfume, marca o nota: vainilla, cereza, café, limón, mango, oud..."
                  className="w-full h-11 pl-10 pr-9 rounded-lg bg-[#FAF9F6] border border-[#E2DDD3] text-sm text-[#171614] placeholder:text-[#8C8479] focus:outline-none focus:bg-white focus:border-[#8F6D3F]"
                />
                {filters.query && (
                  <button
                    type="button"
                    onClick={() => updateFilters({ query: '' })}
                    aria-label="Borrar búsqueda"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8C8479] hover:text-[#171614]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Gender Segmented Control */}
              <div
                role="group"
                aria-label="Filtrar por género"
                className="flex items-center p-1 bg-[#F4F1EA] rounded-lg shrink-0"
              >
                {(['Todos', ...GENDERS] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => updateFilters({ genero: g as PerfumeGender | 'Todos' })}
                    aria-pressed={filters.genero === g}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      filters.genero === g
                        ? 'bg-white text-[#171614] shadow-xs'
                        : 'text-[#59544D] hover:text-[#171614]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowMobileFilters((v) => !v)}
                aria-expanded={showMobileFilters}
                className="sm:hidden inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-lg border border-[#DCD6CB] text-xs font-medium text-[#171614]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showMobileFilters ? 'Ocultar filtros' : 'Más filtros (marca, precio, ocasión)'}</span>
              </button>
            </div>

            {/* Secondary Selects: Brand, Budget, Occasion, Sort */}
            <div
              className={`${
                showMobileFilters ? 'grid' : 'hidden sm:grid'
              } grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2.5 border-t border-[#F2EFE9]`}
            >
              <div>
                <label htmlFor="filter-marca" className="block text-[11px] text-[#6B655D] mb-1">
                  Marca ({BRANDS.length})
                </label>
                <select
                  id="filter-marca"
                  value={filters.marca}
                  onChange={(e) => updateFilters({ marca: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E2DDD3] text-xs font-medium text-[#171614] focus:outline-none focus:border-[#8F6D3F]"
                >
                  <option value="Todas">Todas las marcas</option>
                  {BRANDS.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-presupuesto"
                  className="block text-[11px] text-[#6B655D] mb-1"
                >
                  Presupuesto
                </label>
                <select
                  id="filter-presupuesto"
                  value={filters.presupuesto}
                  onChange={(e) =>
                    updateFilters({
                      presupuesto: e.target.value as CatalogFilters['presupuesto'],
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E2DDD3] text-xs font-medium text-[#171614] focus:outline-none focus:border-[#8F6D3F]"
                >
                  <option value="Todos">Todos los precios</option>
                  <option value="hasta-250">Hasta $ 250.000</option>
                  <option value="250-450">$ 250.000 a $ 450.000</option>
                  <option value="450-700">$ 450.000 a $ 700.000</option>
                  <option value="mas-700">Lujo y Nicho (+ $ 700.000)</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-ocasion" className="block text-[11px] text-[#6B655D] mb-1">
                  Ocasión de uso
                </label>
                <select
                  id="filter-ocasion"
                  value={filters.ocasion}
                  onChange={(e) =>
                    updateFilters({
                      ocasion: e.target.value as PerfumeOccasion | 'Todas',
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E2DDD3] text-xs font-medium text-[#171614] focus:outline-none focus:border-[#8F6D3F]"
                >
                  <option value="Todas">Todas las ocasiones</option>
                  {OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-orden" className="block text-[11px] text-[#6B655D] mb-1">
                  Ordenar por
                </label>
                <select
                  id="filter-orden"
                  value={filters.orden}
                  onChange={(e) =>
                    updateFilters({ orden: e.target.value as CatalogFilters['orden'] })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E2DDD3] text-xs font-medium text-[#171614] focus:outline-none focus:border-[#8F6D3F]"
                >
                  <option value="destacados">Más recomendados primero</option>
                  <option value="precio-asc">Menor a mayor precio</option>
                  <option value="precio-desc">Mayor a menor precio</option>
                  <option value="nombre-asc">Orden alfabético (A–Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid or Empty State */}
          {filteredPerfumes.length === 0 ? (
            <div className="bg-white border border-[#EAE6DE] rounded-2xl p-10 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#171614]">
                No encontramos perfumes con esos filtros
              </p>
              <p className="mt-2 text-sm text-[#6B655D] max-w-md mx-auto">
                Prueba limpiar los filtros o escríbenos por WhatsApp con el nombre de la referencia
                que buscas y te ayudamos a ubicarla.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-lg bg-[#171614] text-white text-sm font-medium hover:bg-[#2F2D29] transition-colors"
                >
                  Ver las 473 referencias
                </button>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-medium hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Preguntar por WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <>
              <div
                data-testid="perfume-grid"
                className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6"
              >
                {visiblePerfumes.map((perfume, idx) => (
                  <PerfumeCard
                    key={perfume.id}
                    perfume={perfume}
                    quantityInCart={cartQtyMap.get(perfume.id) || 0}
                    onSelect={setSelectedPerfume}
                    onAddToCart={handleAddToCart}
                    priority={idx < 8}
                  />
                ))}
              </div>

              {visibleCount < filteredPerfumes.length && (
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#171614] text-white text-sm font-medium hover:bg-[#2F2D29] transition-colors tabular-nums"
                  >
                    Mostrar más perfumes ({visiblePerfumes.length} de {filteredPerfumes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredPerfumes.length)}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white border border-[#DCD6CB] text-[#171614] text-sm font-medium hover:bg-[#F4F1EA] transition-colors tabular-nums"
                  >
                    Ver los {filteredPerfumes.length} en una lista
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Section 4: How to Order (Delirium Partners Transparent Chat Flow) */}
        <section id="como-pedir" className="scroll-mt-20 border-t border-[#EAE6DE] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="max-w-2xl">
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#171614]">
                Cómo hacer tu pedido en 3 pasos
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#59544D]">
                Atención personalizada por WhatsApp para familia, amigos y contactos en toda
                Colombia.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              <div className="pt-4 border-t border-[#EAE6DE]">
                <h3 className="text-xl font-semibold text-[#171614]">
                  01. Explora aroma y notas
                </h3>
                <p className="mt-2 text-sm text-[#59544D] leading-relaxed">
                  Toca cualquier perfume para ver sus notas de salida, corazón y fondo, tamaño del
                  frasco y una descripción clara de cómo huele en piel.
                </p>
              </div>
              <div className="pt-4 border-t border-[#EAE6DE]">
                <h3 className="text-xl font-semibold text-[#171614]">
                  02. Arma tu lista o cotiza uno
                </h3>
                <p className="mt-2 text-sm text-[#59544D] leading-relaxed">
                  Puedes pedir una sola referencia al instante o sumar varios perfumes a &ldquo;Mi
                  pedido&rdquo; si estás comprando regalos para varias personas.
                </p>
              </div>
              <div className="pt-4 border-t border-[#EAE6DE]">
                <h3 className="text-xl font-semibold text-[#171614]">
                  03. Confirmamos envío y pago
                </h3>
                <p className="mt-2 text-sm text-[#59544D] leading-relaxed">
                  Al tocar WhatsApp nos llega tu resumen listo. Te confirmamos disponibilidad
                  actual, valor exacto con envío a tu ciudad y opciones de pago.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-[#EAE6DE] bg-[#FAF9F6] pb-20 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-editorial text-xl font-semibold text-[#171614]">
              Delirium Perfumería
            </p>
            <p className="text-xs text-[#6B655D] mt-1">
              473 referencias · Catálogo actualizado · Pedidos y asesoría al{' '}
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#171614] underline underline-offset-2 tabular-nums"
              >
                {formatDisplayPhone(seller.whatsapp)}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#59544D]">
            <button
              type="button"
              onClick={handleCopyCatalogLink}
              className="hover:text-[#171614] transition-colors"
            >
              {copiedLink ? 'Enlace copiado' : 'Copiar enlace del catálogo'}
            </button>
            <span aria-hidden="true">·</span>
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#15803D] hover:text-[#166534] transition-colors"
            >
              Escribir por WhatsApp
            </a>
          </div>
        </div>
      </footer>

      {/* Modals, Drawer & Floating WhatsApp CTA */}
      <PerfumeDetailModal
        perfume={selectedPerfume}
        seller={seller}
        quantityInCart={selectedPerfume ? cartQtyMap.get(selectedPerfume.id) || 0 : 0}
        onClose={() => setSelectedPerfume(null)}
        onAddToCart={handleAddToCart}
      />

      <AromaRecommenderModal
        open={recommenderOpen}
        perfumes={PERFUMES}
        seller={seller}
        onClose={() => setRecommenderOpen(false)}
        onSelectPerfume={setSelectedPerfume}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        seller={seller}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromCart}
        onClear={handleClearCart}
      />

      <FloatingWhatsApp seller={seller} cartItems={cartItems} />
    </div>
  );
}
