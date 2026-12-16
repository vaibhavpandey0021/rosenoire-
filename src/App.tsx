import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { ArrowRight, PackageSearch, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AccountModal } from './components/AccountModal.tsx';
import { AdminConsole } from './components/AdminConsole.tsx';
import { BagDrawer } from './components/BagDrawer.tsx';
import type { BagItem } from './components/BagDrawer.tsx';
import { EditorialImage } from './components/EditorialImage.tsx';
import { FlatGarmentDiagram } from './components/FlatGarmentDiagram.tsx';
import { Navbar } from './components/Navbar.tsx';
import { OrderTrackerModal } from './components/OrderTrackerModal.tsx';
import type { TrackerMode } from './components/OrderTrackerModal.tsx';
import { ProductModal } from './components/ProductModal.tsx';
import type { AddToBagPayload } from './components/ProductModal.tsx';
import { trackEvent } from './lib/analytics.ts';
import {
  auth,
  ensureUserAccountDoc,
  loadClientEnquiries,
  loadClientMeasurements,
  saveClientEnquirySummary,
  saveClientMeasurement,
} from './lib/firebase.ts';
import type {
  SavedClientEnquiry,
  SavedClientMeasurement,
} from './lib/firebase.ts';
import {
  LANG_STORAGE_KEY,
  getTranslations,
  isValidLanguage,
} from './lib/i18n.ts';
import type { LanguageCode } from './lib/i18n.ts';
import { MEASUREMENT_LIMITS, formatEUR } from './lib/sizing.ts';
import type {
  MeasurementLimits,
  MeasurementUnit,
  OrderRecord,
  Product,
} from './lib/sizing.ts';

const HERO_IMAGE = '/src/assets/images/rosenoire_hero_campaign_1797230381199.jpg';
const BAG_STORAGE_KEY = 'rosenoire_bag_v1';

type CategoryFilter = 'All' | 'Outerwear' | 'Tailoring' | 'Shirting' | 'Trousers';
const CATEGORY_ORDER: Array<Exclude<CategoryFilter, 'All'>> = [
  'Tailoring',
  'Outerwear',
  'Shirting',
  'Trousers',
];

function loadInitialBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BagItem[]) : [];
  } catch {
    return [];
  }
}

function loadInitialLang(): LanguageCode {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    return isValidLanguage(raw) ? raw : 'en';
  } catch {
    return 'en';
  }
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );
  const [lang, setLang] = useState<LanguageCode>(loadInitialLang);
  const [products, setProducts] = useState<Product[]>([]);
  const [limits, setLimits] =
    useState<Record<MeasurementUnit, MeasurementLimits>>(MEASUREMENT_LIMITS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>(loadInitialBag);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerMode, setTrackerMode] = useState<TrackerMode>('track');
  const [trackerPrefill, setTrackerPrefill] = useState<{
    reference?: string;
    email?: string;
  }>({});
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [savedMeasurements, setSavedMeasurements] = useState<SavedClientMeasurement[]>([]);
  const [clientEnquiries, setClientEnquiries] = useState<SavedClientEnquiry[]>([]);

  const copy = getTranslations(lang);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser || !nextUser.emailVerified) {
        setSavedMeasurements([]);
        setClientEnquiries([]);
        return;
      }
      void (async () => {
        try {
          await ensureUserAccountDoc(nextUser);
          const [fits, history] = await Promise.all([
            loadClientMeasurements(nextUser.uid),
            loadClientEnquiries(nextUser.uid),
          ]);
          setSavedMeasurements(fits);
          setClientEnquiries(history);
        } catch (err) {
          console.error('Failed to sync client salon data:', err);
        }
      })();
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/products');
      if (!res.ok) {
        throw new Error('Unable to load the collection right now.');
      }
      const data = (await res.json()) as {
        products?: Product[];
        measurementLimits?: Record<MeasurementUnit, MeasurementLimits>;
      };
      setProducts(Array.isArray(data.products) ? data.products : []);
      if (data.measurementLimits) {
        setLimits(data.measurementLimits);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load the collection.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pathname === '/' || pathname === '') {
      void fetchProducts();
    }
  }, [pathname]);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  const handleOpenProduct = (product: Product) => {
    trackEvent('product_view', { productId: product.id });
    setSelectedProduct(product);
  };

  const handleAddToBag = ({ product, unit, width, length }: AddToBagPayload) => {
    const key = `${product.id}__${unit}__${width}__${length}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + 1) }
            : item,
        );
      }
      return [
        ...prev,
        {
          key,
          product,
          unit,
          width,
          length,
          quantity: 1,
        },
      ];
    });
    setSelectedProduct(null);
    setBagOpen(true);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const openTracker = (
    mode: TrackerMode,
    prefill?: { reference?: string; email?: string },
  ) => {
    setTrackerMode(mode);
    setTrackerPrefill(prefill ?? {});
    setTrackerOpen(true);
  };

  const availableCategories: CategoryFilter[] = [
    'All',
    ...CATEGORY_ORDER.filter((cat) => products.some((p) => p.category === cat)),
  ];

  const effectiveCategory = availableCategories.includes(activeCategory)
    ? activeCategory
    : 'All';

  const filteredProducts =
    effectiveCategory === 'All'
      ? products
      : products.filter((p) => p.category === effectiveCategory);

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  if (pathname === '/admin' || pathname === '/admin/') {
    return <AdminConsole onNavigateHome={() => navigateTo('/')} />;
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F2EA] text-[#141110]">
      <Navbar
        bagCount={bagCount}
        lang={lang}
        copy={copy}
        user={user}
        onChangeLang={setLang}
        onOpenBag={() => setBagOpen(true)}
        onOpenTracker={(mode) => openTracker(mode)}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <main className="flex-1">
        {/* Section 1: Parisian Haute Couture Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center py-2 lg:py-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#6E2B38]" aria-hidden="true" />
                <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#6E2B38]">
                  {copy.hero.eyebrow}
                </p>
              </div>

              <h1 className="mt-5 font-display text-[clamp(2.65rem,4.5vw,4.3rem)] font-normal leading-[1.03] tracking-[-0.01em] text-[#141110] text-balance drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                {copy.hero.headline}
              </h1>

              <p className="mt-6 text-[15px] leading-[1.78] text-[#5C5449] max-w-md">
                {copy.hero.subtitle}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#collection"
                  className="rn-btn-noir-3d inline-flex items-center gap-3 px-7 py-3.5 text-[#F6F2EA] text-[11px] font-medium tracking-[0.18em] uppercase rounded-none border border-[#9E7E4B]/40 whitespace-nowrap shrink-0 min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C]"
                >
                  <span>{copy.hero.discoverCta}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C9A96E]" aria-hidden="true" />
                </a>
                <a
                  href="#made-to-measure"
                  className="inline-flex items-center gap-2 px-2 py-3 text-[11px] font-medium tracking-[0.18em] uppercase text-[#141110] border-b border-[#6E2B38]/40 hover:border-[#6E2B38] hover:text-[#6E2B38] transition-colors whitespace-nowrap shrink-0"
                >
                  {copy.hero.sizingCta}
                </a>
              </div>

              {/* Client Concierge Quick Actions: Track Order & Refund Request */}
              <div className="mt-8 pt-6 border-t border-[#D6CBBA] flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openTracker('track')}
                  className="rn-btn-ivory-3d inline-flex items-center gap-2 px-4 py-2.5 border border-[#D6CBBA] text-[11px] font-medium uppercase tracking-[0.14em] text-[#141110] hover:border-[#9E7E4B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <PackageSearch className="w-3.5 h-3.5 text-[#9E7E4B]" aria-hidden="true" />
                  <span>{copy.hero.trackCta}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openTracker('refund')}
                  className="rn-btn-ivory-3d inline-flex items-center gap-2 px-4 py-2.5 border border-[#D6CBBA] text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5449] hover:border-[#6E2B38]/70 hover:text-[#4B1E26] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#6E2B38]" aria-hidden="true" />
                  <span>{copy.hero.refundCta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rn-hero-plinth p-2.5 sm:p-3 border border-[#D6CBBA] h-full">
                <div className="w-full h-full aspect-[16/10] lg:aspect-[16/11] bg-[#ECE4D5] overflow-hidden border border-[#9E7E4B]/35 shadow-[inset_0_2px_10px_rgba(11,11,12,0.12)]">
                  <EditorialImage
                    src={HERO_IMAGE}
                    alt="ROSENOIRE Paris tailored charcoal wool coat draped over a limestone plinth in natural light"
                    loading="eager"
                    fetchPriority="high"
                    fallbackLabel="ROSENOIRE · PARIS"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Maison Codes Hairline Strip */}
          <div className="mt-14 pt-8 border-t border-[#D6CBBA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {copy.hero.codes.map((item) => (
              <div
                key={item.numeral}
                className="rn-surface-3d p-4 border border-[#D6CBBA]/85 space-y-1.5"
              >
                <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#6E2B38]">
                  {item.numeral} · {item.title}
                </p>
                <p className="text-xs leading-relaxed text-[#5C5449]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Curated Collection Grid */}
        <section
          id="collection"
          className="border-t border-[#D6CBBA] py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#6E2B38]">
                {copy.collection.eyebrow}
              </p>
              <h2 className="mt-2.5 font-display text-3xl sm:text-[2.65rem] font-normal tracking-[-0.01em] text-[#141110] text-balance">
                {copy.collection.title}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter collection by category"
              className="rn-surface-3d flex flex-wrap items-center gap-1 p-1 border border-[#D6CBBA] rounded-none self-start md:self-auto"
            >
              {availableCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={effectiveCategory === category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-medium rounded-none transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141110] ${
                    effectiveCategory === category
                      ? 'rn-btn-noir-3d text-[#F6F2EA] border border-[#9E7E4B]/40'
                      : 'text-[#5C5449] hover:text-[#141110]'
                  }`}
                >
                  {copy.collection.categories[category]}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {[0, 1, 2].map((slot) => (
                <div
                  key={slot}
                  className="animate-pulse space-y-3"
                  aria-hidden="true"
                >
                  <div className="aspect-[3/4] bg-[#ECE4D5] border border-[#D6CBBA]" />
                  <div className="h-3 w-28 bg-[#D6CBBA]" />
                  <div className="h-5 w-48 bg-[#D6CBBA]" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="rn-surface-3d mt-12 p-10 border border-[#D6CBBA] text-center">
              <p className="text-sm text-[#141110]">{loadError}</p>
              <button
                type="button"
                onClick={() => void fetchProducts()}
                className="rn-btn-noir-3d mt-4 px-6 py-2.5 text-[#F6F2EA] text-[11px] font-medium uppercase tracking-[0.16em] cursor-pointer"
              >
                {copy.collection.retry}
              </button>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-14">
              {filteredProducts.map((product) => (
                <article key={product.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => handleOpenProduct(product)}
                    className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141110] cursor-pointer"
                  >
                    <div className="rn-card-3d aspect-[3/4] border border-[#D6CBBA] group-hover:border-[#9E7E4B] rounded-none overflow-hidden flex items-center justify-center p-1">
                      <EditorialImage
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        fallbackLabel={product.name}
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-[#5C5449]">
                      <span className="text-[#6E2B38] font-medium">
                        {copy.collection.categories[product.category] ?? product.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{product.fabric.split('·')[0].trim()}</span>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-[1.35rem] leading-snug font-normal text-[#141110] group-hover:text-[#6E2B38] transition-colors">
                        {product.name}
                      </h3>
                      <span className="text-sm font-medium text-[#141110] tabular-nums shrink-0">
                        {formatEUR(product.price)}
                      </span>
                    </div>
                  </button>

                  <div className="mt-3.5 pt-3 border-t border-[#D6CBBA]/85 flex items-center justify-between">
                    <span className="text-[11px] tracking-[0.08em] text-[#5C5449]">
                      {copy.collection.surMesureTag}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenProduct(product)}
                      className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#141110] hover:text-[#6E2B38] underline underline-offset-4 cursor-pointer"
                    >
                      {copy.collection.selectMeasure}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Our House Story */}
        <section
          id="atelier"
          className="rn-atelier-3d text-[#F6F2EA] py-24 sm:py-32 border-t border-[#9E7E4B]/35"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C9A96E]" aria-hidden="true" />
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#C9A96E]">
                  {copy.atelier.eyebrow}
                </p>
              </div>
              <h2 className="mt-4 font-display text-3xl sm:text-[2.75rem] font-normal leading-[1.12] text-balance">
                {copy.atelier.title}
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-6 text-[15px] leading-[1.82] text-[#D6CBBA]">
              <p>{copy.atelier.p1}</p>
              <p>{copy.atelier.p2}</p>

              <div className="pt-8 border-t border-[#F6F2EA]/15 grid grid-cols-1 sm:grid-cols-3 gap-6">
                {copy.atelier.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="p-4 bg-[#1B1617]/75 border border-[#C9A96E]/25 shadow-[inset_0_1px_0_rgba(201,169,110,0.16),0_12px_26px_-14px_rgba(0,0,0,0.65)]"
                  >
                    <p className="font-display text-2xl font-normal text-[#F6F2EA]">
                      {pillar.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#C9A96E]/90">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Made-to-Measure Guide */}
        <section
          id="made-to-measure"
          className="py-24 sm:py-32 max-w-7xl mx-auto px-4 sm:px-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#6E2B38]">
                {copy.sizingGuide.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-[2.65rem] font-normal text-[#141110] text-balance leading-tight">
                {copy.sizingGuide.title}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#5C5449]">
                {copy.sizingGuide.intro}
              </p>

              <dl className="mt-8 space-y-6 border-t border-[#D6CBBA] pt-7">
                {copy.sizingGuide.steps.map((step) => (
                  <div key={step.term}>
                    <dt className="text-xs font-medium uppercase tracking-[0.14em] text-[#141110]">
                      {step.term}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-[#5C5449]">
                      {step.desc}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rn-surface-3d lg:col-span-6 border border-[#D6CBBA] rounded-none p-7 sm:p-12">
              <FlatGarmentDiagram />
              <p className="mt-5 text-center text-[11px] tracking-[0.12em] uppercase text-[#5C5449]">
                {copy.sizingGuide.diagramCaption}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D6CBBA] bg-gradient-to-b from-[#EFE8D9] to-[#E5DCC9] py-14 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div>
            <span className="font-display text-2xl tracking-[0.28em] text-[#141110]">
              ROSENOIRE
            </span>
            <p className="mt-2 text-[11px] tracking-[0.14em] uppercase text-[#5C5449]">
              {copy.footer.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-8 text-[11px] uppercase tracking-[0.16em] text-[#5C5449]">
            <a href="#collection" className="hover:text-[#141110] transition-colors">
              {copy.nav.collection}
            </a>
            <a href="#atelier" className="hover:text-[#141110] transition-colors">
              {copy.nav.maison}
            </a>
            <a href="#made-to-measure" className="hover:text-[#141110] transition-colors">
              {copy.nav.surMesure}
            </a>
            <button
              type="button"
              onClick={() => openTracker('track')}
              className="hover:text-[#141110] transition-colors cursor-pointer uppercase tracking-[0.16em]"
            >
              {copy.nav.trackOrder}
            </button>
            <button
              type="button"
              onClick={() => openTracker('refund')}
              className="hover:text-[#6E2B38] transition-colors cursor-pointer uppercase tracking-[0.16em]"
            >
              {copy.nav.refundRequest}
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="hover:text-[#141110] transition-colors cursor-pointer uppercase tracking-[0.16em]"
            >
              {copy.nav.bag}
            </button>
          </div>
        </div>
      </footer>

      <ProductModal
        product={selectedProduct}
        limits={limits}
        copy={copy}
        savedMeasurements={savedMeasurements}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        lang={lang}
        copy={copy}
        user={user}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
        onTrackOrder={(reference, email) =>
          openTracker('track', { reference, email })
        }
        onOrderRecorded={(order: OrderRecord, saveFitToAccount: boolean, primaryItem?: BagItem) => {
          if (!user || !user.emailVerified) return;
          void (async () => {
            try {
              await ensureUserAccountDoc(user);
              await saveClientEnquirySummary(user.uid, order);
              if (saveFitToAccount && primaryItem) {
                const savedFit = await saveClientMeasurement(user.uid, {
                  label: primaryItem.product.name.slice(0, 80),
                  unit: primaryItem.unit,
                  width: primaryItem.width,
                  length: primaryItem.length,
                });
                setSavedMeasurements((prev) => [savedFit, ...prev]);
              }
              const updatedEnquiries = await loadClientEnquiries(user.uid);
              setClientEnquiries(updatedEnquiries);
            } catch (err) {
              console.error('Failed to record client salon enquiry:', err);
            }
          })();
        }}
      />

      <OrderTrackerModal
        open={trackerOpen}
        initialMode={trackerMode}
        initialReference={trackerPrefill.reference}
        initialEmail={trackerPrefill.email}
        lang={lang}
        copy={copy}
        onClose={() => setTrackerOpen(false)}
      />

      <AccountModal
        open={accountOpen}
        user={user}
        authReady={authReady}
        measurements={savedMeasurements}
        enquiries={clientEnquiries}
        limits={limits}
        lang={lang}
        copy={copy}
        onClose={() => setAccountOpen(false)}
        onMeasurementsChanged={setSavedMeasurements}
        onTrackEnquiry={(mode, reference, email) =>
          openTracker(mode, { reference, email })
        }
      />
    </div>
  );
}
