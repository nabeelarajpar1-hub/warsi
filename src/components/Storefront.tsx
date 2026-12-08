import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { GenderAudience, Product } from '../types';
import { HERO_BANNER_IMAGE, PROMO_BANNER_IMAGE } from '../data/demoCatalog';
import { buildWhatsAppUrl, formatPKR, WHATSAPP_DISPLAY } from '../utils/commerce';
import { ProductCard } from './ProductCard';
import { ResilientImage } from './ResilientImage';
import { ActivePageView } from './Navbar';

interface StorefrontProps {
  onSelectProduct: (product: Product) => void;
  onNavigateView: (view: ActivePageView, sectionId?: string) => void;
}

const CUSTOMER_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Hamza Tariq',
    city: 'Karachi · DHA Phase 5',
    item: 'Selvedge Straight Fit Jeans (Size L)',
    quote:
      'Ordered on Cash on Delivery and the denim weight feels substantial without being stiff in Karachi heat. Stitching around the pockets is cleaner than imported mall brands.',
  },
  {
    id: 'rev-2',
    name: 'Ayesha Siddiqui',
    city: 'Karachi · Clifton Block 4',
    item: 'Architectural Wide Leg Denim & Alabaster Basic Shirt',
    quote:
      'Used the measurement size guide before ordering and size M fit right at the waist. Arrived in 48 hours via rider with neat packaging.',
  },
  {
    id: 'rev-3',
    name: 'Bilal Raza',
    city: 'Islamabad · F-10',
    item: 'Sandstone Heavyweight Oversized Shirt (Size XL)',
    quote:
      'The beige overshirt fabric drapes sharply over a tee and did not shrink after wash. WhatsApp support confirmed chest measurements before dispatch.',
  },
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

function sortProductsList(list: Product[], sort: SortOption): Product[] {
  if (sort === 'featured') return list;
  const copy = [...list];
  if (sort === 'price-asc') {
    return copy.sort((a, b) => a.pricePkr - b.pricePkr);
  }
  if (sort === 'price-desc') {
    return copy.sort((a, b) => b.pricePkr - a.pricePkr);
  }
  return copy.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
}

export function Storefront({
  onSelectProduct,
  onNavigateView,
}: StorefrontProps) {
  const { products, categories, deliverySettings, catalogSource, pushToast } = useStore();

  const [jeansSubFilter, setJeansSubFilter] = useState<string>('All');
  const [jeansGenderFilter, setJeansGenderFilter] = useState<'All' | GenderAudience>('All');
  const [jeansColorFilter, setJeansColorFilter] = useState<string>('All');
  const [jeansSizeFilter, setJeansSizeFilter] = useState<string>('All');
  const [jeansSort, setJeansSort] = useState<SortOption>('featured');

  const [shirtsSubFilter, setShirtsSubFilter] = useState<string>('All');
  const [shirtsGenderFilter, setShirtsGenderFilter] = useState<'All' | GenderAudience>('All');
  const [shirtsColorFilter, setShirtsColorFilter] = useState<string>('All');
  const [shirtsSizeFilter, setShirtsSizeFilter] = useState<string>('All');
  const [shirtsSort, setShirtsSort] = useState<SortOption>('featured');

  const [chinosSubFilter, setChinosSubFilter] = useState<string>('All');
  const [chinosSort, setChinosSort] = useState<SortOption>('featured');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const jeansCategory = categories.find((c) => c.label.toLowerCase() === 'jeans');
  const shirtsCategory = categories.find((c) => c.label.toLowerCase() === 'shirts');
  const tshirtsCategory = categories.find((c) => c.label.toLowerCase() === 't-shirts');
  const chinosCategory = categories.find(
    (c) => c.label.toLowerCase() === 'trousers & chinos'
  );
  const extraCategories = categories.filter((c) => {
    const lower = c.label.toLowerCase();
    return (
      lower !== 'jeans' &&
      lower !== 'shirts' &&
      lower !== 't-shirts' &&
      lower !== 'trousers & chinos'
    );
  });

  const availableJeansColors = useMemo(() => {
    const names = new Set<string>();
    products
      .filter((p) => p.category.toLowerCase() === 'jeans')
      .forEach((p) => p.colors.forEach((c) => names.add(c.name)));
    return ['All', ...Array.from(names)];
  }, [products]);

  const availableShirtsColors = useMemo(() => {
    const names = new Set<string>();
    products
      .filter((p) => {
        const lower = p.category.toLowerCase();
        return lower === 'shirts' || lower === 't-shirts';
      })
      .forEach((p) => p.colors.forEach((c) => names.add(c.name)));
    return ['All', ...Array.from(names)];
  }, [products]);

  const jeansProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      if (p.category.toLowerCase() !== 'jeans') return false;
      if (jeansSubFilter !== 'All' && p.subcategory !== jeansSubFilter) return false;
      if (
        jeansGenderFilter !== 'All' &&
        p.gender !== jeansGenderFilter &&
        p.gender !== 'Unisex'
      ) {
        return false;
      }
      if (
        jeansColorFilter !== 'All' &&
        !p.colors.some((c) => c.name === jeansColorFilter)
      ) {
        return false;
      }
      if (
        jeansSizeFilter !== 'All' &&
        !p.sizes.includes(jeansSizeFilter as Product['sizes'][number])
      ) {
        return false;
      }
      return true;
    });
    return sortProductsList(filtered, jeansSort);
  }, [
    products,
    jeansSubFilter,
    jeansGenderFilter,
    jeansColorFilter,
    jeansSizeFilter,
    jeansSort,
  ]);

  const shirtsAndTeesProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      const lowerCat = p.category.toLowerCase();
      if (lowerCat !== 'shirts' && lowerCat !== 't-shirts') return false;
      if (shirtsSubFilter === 'All Shirts' && lowerCat !== 'shirts') return false;
      if (shirtsSubFilter === 'All T-Shirts' && lowerCat !== 't-shirts') return false;
      if (
        shirtsSubFilter !== 'All' &&
        shirtsSubFilter !== 'All Shirts' &&
        shirtsSubFilter !== 'All T-Shirts' &&
        p.subcategory !== shirtsSubFilter
      ) {
        return false;
      }
      if (
        shirtsGenderFilter !== 'All' &&
        p.gender !== shirtsGenderFilter &&
        p.gender !== 'Unisex'
      ) {
        return false;
      }
      if (
        shirtsColorFilter !== 'All' &&
        !p.colors.some((c) => c.name === shirtsColorFilter)
      ) {
        return false;
      }
      if (
        shirtsSizeFilter !== 'All' &&
        !p.sizes.includes(shirtsSizeFilter as Product['sizes'][number])
      ) {
        return false;
      }
      return true;
    });
    return sortProductsList(filtered, shirtsSort);
  }, [
    products,
    shirtsSubFilter,
    shirtsGenderFilter,
    shirtsColorFilter,
    shirtsSizeFilter,
    shirtsSort,
  ]);

  const chinosProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      if (p.category.toLowerCase() !== 'trousers & chinos') return false;
      if (chinosSubFilter !== 'All' && p.subcategory !== chinosSubFilter) return false;
      return true;
    });
    return sortProductsList(filtered, chinosSort);
  }, [products, chinosSubFilter, chinosSort]);

  const categoryQuickTiles = useMemo(
    () => [
      {
        label: 'Denim Jeans',
        subtitle: 'Straight · Slim · Baggy',
        count: products.filter((p) => p.category.toLowerCase() === 'jeans').length,
        image: '/src/assets/images/mens_jeans_light_blue_1796641951600.jpg',
        href: '#shop-jeans',
        onClick: () => setJeansSubFilter('All'),
      },
      {
        label: 'Tailored Shirts',
        subtitle: 'Casual · Formal · Oversized',
        count: products.filter((p) => p.category.toLowerCase() === 'shirts').length,
        image: '/src/assets/images/mens_shirt_navy_casual_1796641952795.jpg',
        href: '#shop-shirts',
        onClick: () => setShirtsSubFilter('All Shirts'),
      },
      {
        label: 'Crew T-Shirts',
        subtitle: '240gsm Combed Jersey',
        count: products.filter((p) => p.category.toLowerCase() === 't-shirts').length,
        image: '/src/assets/images/mens_tshirt_charcoal_white_1796641952288.jpg',
        href: '#shop-shirts',
        onClick: () => setShirtsSubFilter('All T-Shirts'),
      },
      {
        label: 'Chinos & Trousers',
        subtitle: 'Stretch · Pleated Tailored',
        count: products.filter(
          (p) => p.category.toLowerCase() === 'trousers & chinos'
        ).length,
        image: '/src/assets/images/mens_chinos_beige_olive_1796641951592.jpg',
        href: '#shop-chinos',
        onClick: () => setChinosSubFilter('All'),
      },
    ],
    [products]
  );

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNewArrival),
    [products]
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller),
    [products]
  );

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      pushToast('error', 'Please enter a valid email address.');
      return;
    }
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    pushToast('success', 'Subscribed to WARSI GARMENTS seasonal lookbook updates.');
  };

  return (
    <div>
      {catalogSource === 'starter-preview' && (
        <div className="bg-[#F3F1EC] border-b border-[#E5E2DC] px-4 py-2 text-center text-xs text-[#3F3F46]">
          <span>
            Showing starter catalog preview — sign in to{' '}
            <button
              type="button"
              onClick={() => onNavigateView('admin')}
              className="underline underline-offset-4 font-medium text-[#111111]"
            >
              Admin
            </button>{' '}
            to seed or publish products to Firestore.
          </span>
        </div>
      )}

      {/* 3. Hero Banner */}
      <section className="relative w-full min-h-[72vh] lg:min-h-[80vh] flex items-end bg-[#18181B] overflow-hidden">
        <motion.div
          initial={{ scale: 1.05, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <ResilientImage
            src={HERO_BANNER_IMAGE}
            alt="WARSI GARMENTS — Contemporary Western Jeans, Shirts, T-Shirts and Chinos"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15" />
        </motion.div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-medium tracking-[0.2em] uppercase text-[#D6C7B2]"
            >
              WARSI GARMENTS · Karachi, Pakistan
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08]"
            >
              Modern Style. Everyday Confidence.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 text-sm sm:text-base text-[#E4E4E7] max-w-xl leading-relaxed"
            >
              Denim jeans, tailored shirts, heavyweight crew-neck tees, and stretch chinos engineered for men and women across Pakistan. Delivered nationwide on Cash on Delivery.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <motion.a
                whileTap={{ scale: 0.98 }}
                href="#shop-jeans"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-[#111111] text-xs font-semibold tracking-widest uppercase hover:bg-[#F3F1EC] transition-colors"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </motion.a>
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => onNavigateView('support')}
                className="px-6 py-3.5 border border-white/60 text-white text-xs font-medium tracking-wider uppercase hover:bg-white/10 transition-colors"
              >
                Size Concierge
              </motion.button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3b. 4-Column Category Quick-Shop Strip */}
      <section
        aria-label="Shop by Category"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categoryQuickTiles.map((tile, idx) => (
            <motion.a
              key={tile.label}
              href={tile.href}
              onClick={tile.onClick}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.32,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -2 }}
              className="group relative flex items-center gap-3.5 p-3 bg-white border border-[#E5E2DC] hover:border-[#111111] hover:shadow-sm transition-colors"
            >
              <div className="w-14 h-16 shrink-0 bg-[#F3F1EC] overflow-hidden border border-[#E5E2DC]">
                <ResilientImage
                  src={tile.image}
                  alt={tile.label}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-sm sm:text-base font-semibold text-[#111111] truncate">
                  {tile.label}
                </p>
                <p className="text-[11px] text-[#52525B] truncate">{tile.subtitle}</p>
                <p className="mt-1 font-mono text-[11px] tabular-nums text-[#111111]">
                  {tile.count} {tile.count === 1 ? 'Style' : 'Styles'} →
                </p>
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* 4. Shop Jeans Section */}
      <section
        id="shop-jeans"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 border-b border-[#E5E2DC]"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
              Denim Collection · Multiple Colours &amp; Sizes (XS–XXL)
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#111111]">
              Shop Jeans
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Men', 'Women', 'Unisex'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setJeansGenderFilter(g)}
                className={`px-3 py-1.5 text-xs border transition-colors ${
                  jeansGenderFilter === g
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
                }`}
              >
                {g}
              </button>
            ))}
            <select
              aria-label="Sort Jeans"
              value={jeansSort}
              onChange={(e) => setJeansSort(e.target.value as SortOption)}
              className="ml-1 px-3 py-1.5 text-xs bg-white border border-[#E5E2DC] text-[#111111] focus:outline-none focus:border-[#111111]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Drops</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {['All', ...(jeansCategory?.subcategories || [])].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setJeansSubFilter(sub)}
              className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                jeansSubFilter === sub
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-[#F3F1EC] text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
              }`}
            >
              {sub === 'All' ? 'All Fits' : sub}
            </button>
          ))}
        </div>

        {/* Colour & Size Filter Row for Jeans */}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#52525B] mr-1">Colour:</span>
            {availableJeansColors.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setJeansColorFilter(col)}
                className={`px-2.5 py-1 border transition-colors ${
                  jeansColorFilter === col
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E2DC] bg-white text-[#3F3F46] hover:border-[#111111]'
                }`}
              >
                {col}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#52525B] mr-1">Size:</span>
            {['All', 'XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setJeansSizeFilter(sz)}
                className={`px-2.5 py-1 font-mono border transition-colors ${
                  jeansSizeFilter === sz
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E2DC] bg-white text-[#3F3F46] hover:border-[#111111]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {jeansProducts.length === 0 ? (
          <div className="mt-10 p-10 bg-white border border-[#E5E2DC] text-center">
            <p className="text-sm text-[#52525B]">
              No denim styles match this exact combination (
              {[
                jeansGenderFilter !== 'All' ? jeansGenderFilter : null,
                jeansSubFilter !== 'All' ? jeansSubFilter : null,
                jeansColorFilter !== 'All' ? `Colour: ${jeansColorFilter}` : null,
                jeansSizeFilter !== 'All' ? `Size: ${jeansSizeFilter}` : null,
              ]
                .filter(Boolean)
                .join(' · ') || 'current filters'}
              ).
            </p>
            <button
              type="button"
              onClick={() => {
                setJeansSubFilter('All');
                setJeansGenderFilter('All');
                setJeansColorFilter('All');
                setJeansSizeFilter('All');
              }}
              className="mt-4 px-4 py-2 bg-[#111111] text-white text-xs uppercase tracking-wider"
            >
              Reset Jeans Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {jeansProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
                preferredColorName={jeansColorFilter}
                preferredSize={jeansSizeFilter}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. Shop Shirts & T-Shirts Section */}
      <section
        id="shop-shirts"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-b border-[#E5E2DC]"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
              Shirting, Overshirts &amp; 240gsm Crew Tees
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#111111]">
              Shop Shirts &amp; T-Shirts
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Men', 'Women', 'Unisex'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setShirtsGenderFilter(g)}
                className={`px-3 py-1.5 text-xs border transition-colors ${
                  shirtsGenderFilter === g
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
                }`}
              >
                {g}
              </button>
            ))}
            <select
              aria-label="Sort Shirts and T-Shirts"
              value={shirtsSort}
              onChange={(e) => setShirtsSort(e.target.value as SortOption)}
              className="ml-1 px-3 py-1.5 text-xs bg-white border border-[#E5E2DC] text-[#111111] focus:outline-none focus:border-[#111111]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Drops</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            'All',
            'All Shirts',
            'All T-Shirts',
            ...(shirtsCategory?.subcategories || []),
            ...(tshirtsCategory?.subcategories || []),
          ].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setShirtsSubFilter(sub)}
              className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                shirtsSubFilter === sub
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-[#F3F1EC] text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
              }`}
            >
              {sub === 'All' ? 'All Tops' : sub}
            </button>
          ))}
        </div>

        {/* Colour & Size Filter Row for Shirts & T-Shirts */}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#52525B] mr-1">Colour:</span>
            {availableShirtsColors.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setShirtsColorFilter(col)}
                className={`px-2.5 py-1 border transition-colors ${
                  shirtsColorFilter === col
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E2DC] bg-white text-[#3F3F46] hover:border-[#111111]'
                }`}
              >
                {col}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#52525B] mr-1">Size:</span>
            {['All', 'XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setShirtsSizeFilter(sz)}
                className={`px-2.5 py-1 font-mono border transition-colors ${
                  shirtsSizeFilter === sz
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E2DC] bg-white text-[#3F3F46] hover:border-[#111111]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {shirtsAndTeesProducts.length === 0 ? (
          <div className="mt-10 p-10 bg-white border border-[#E5E2DC] text-center">
            <p className="text-sm text-[#52525B]">
              No shirts or t-shirts match the selected filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setShirtsSubFilter('All');
                setShirtsGenderFilter('All');
                setShirtsColorFilter('All');
                setShirtsSizeFilter('All');
              }}
              className="mt-4 px-4 py-2 bg-[#111111] text-white text-xs uppercase tracking-wider"
            >
              Reset Top Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {shirtsAndTeesProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
                preferredColorName={shirtsColorFilter}
                preferredSize={shirtsSizeFilter}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5b. Shop Trousers & Chinos Section */}
      <section
        id="shop-chinos"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-b border-[#E5E2DC]"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
              Smart Casual &amp; Tailored Bottoms
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#111111]">
              Shop Trousers &amp; Chinos
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', ...(chinosCategory?.subcategories || [])].map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setChinosSubFilter(sub)}
                className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                  chinosSubFilter === sub
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-[#F3F1EC] text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
                }`}
              >
                {sub === 'All' ? 'All Chinos & Trousers' : sub}
              </button>
            ))}
            <select
              aria-label="Sort Chinos and Trousers"
              value={chinosSort}
              onChange={(e) => setChinosSort(e.target.value as SortOption)}
              className="ml-1 px-3 py-2 text-xs bg-white border border-[#E5E2DC] text-[#111111] focus:outline-none focus:border-[#111111]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Drops</option>
            </select>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {chinosProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* Extra Custom Categories added via Admin */}
      {extraCategories.map((cat) => {
        const catItems = products.filter(
          (p) => p.category.toLowerCase() === cat.label.toLowerCase()
        );
        if (catItems.length === 0) return null;
        return (
          <section
            key={cat.id}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#E5E2DC]"
          >
            <h2 className="font-serif text-3xl font-semibold text-[#111111]">
              {cat.label}
            </h2>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {catItems.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelectProduct={onSelectProduct}
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* 6. New Arrivals */}
      <section
        id="new-arrivals"
        className="bg-[#F3F1EC] border-b border-[#E5E2DC] py-16 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
                Season Drop
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#111111]">
                New Arrivals
              </h2>
            </div>
            <span className="font-mono text-xs text-[#52525B]">
              {newArrivals.length} Styles
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {newArrivals.slice(0, 6).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Best Sellers */}
      <section
        id="best-sellers"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
              Most Requested
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#111111]">
              Best Sellers
            </h2>
          </div>
          <span className="font-mono text-xs text-[#52525B]">
            {bestSellers.length} Icons
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bestSellers.slice(0, 6).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* 8. Promotional Banner */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative bg-[#111111] text-white overflow-hidden"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
            <p className="text-xs tracking-[0.2em] uppercase text-[#D6C7B2]">
              Nationwide Cash on Delivery
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-white leading-tight">
              Complimentary Delivery on Orders Above{' '}
              <span className="font-mono">
                {formatPKR(deliverySettings.freeShippingThresholdPkr)}
              </span>
            </h2>
            <p className="mt-4 text-sm text-[#D4D4D8] leading-relaxed max-w-lg">
              Build your capsule wardrobe by pairing any heavyweight denim fit with a tailored cotton shirt. Standard orders ship flat-rate across Pakistan at{' '}
              <span className="font-mono text-white">
                {formatPKR(deliverySettings.flatRatePkr)}
              </span>
              .
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <motion.a
                whileTap={{ scale: 0.98 }}
                href="#shop-shirts"
                className="px-6 py-3 bg-white text-[#111111] text-xs font-semibold uppercase tracking-wider hover:bg-[#F3F1EC] transition-colors"
              >
                Explore Shirts
              </motion.a>
              <motion.a
                whileTap={{ scale: 0.98 }}
                href={buildWhatsAppUrl(
                  'Assalam-o-Alaikum WARSI GARMENTS, I would like bundle recommendations for Jeans and Shirts.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 border border-white/40 text-white text-xs font-medium uppercase tracking-wider hover:bg-white/10 transition-colors"
              >
                Ask Stylist ({WHATSAPP_DISPLAY})
              </motion.a>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[320px] lg:min-h-[440px]">
            <ResilientImage
              src={PROMO_BANNER_IMAGE}
              alt="Folded stacks of WARSI GARMENTS denim jeans and cotton shirts"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </motion.section>

      {/* 9. Why Shop With Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-b border-[#E5E2DC]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
            The WARSI Standard
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
            Why Shop With Us
          </h2>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Truck,
              title: 'Cash on Delivery Only',
              desc: `Pay securely in PKR at your doorstep anywhere in Pakistan. Flat ${formatPKR(
                deliverySettings.flatRatePkr
              )} shipping or free above ${formatPKR(
                deliverySettings.freeShippingThresholdPkr
              )}.`,
            },
            {
              icon: ShieldCheck,
              title: 'Tailored Weight & Stitch',
              desc: 'Every batch is inspected for GSM fabric density, reactive dye fastness, and reinforced bar-tack denim seams.',
            },
            {
              icon: RefreshCw,
              title: '7-Day Easy Size Exchange',
              desc: 'Need a different size? Exchange unworn garments with original tags within 7 days of delivery.',
            },
            {
              icon: MessageCircle,
              title: 'Direct WhatsApp Fit Help',
              desc: `Speak directly with our sizing team at ${WHATSAPP_DISPLAY} before dispatch for zero guesswork.`,
            },
          ].map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.32,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -2 }}
                className="bg-white border border-[#E5E2DC] p-6 transition-shadow hover:shadow-sm"
              >
                <Icon className="w-5 h-5 text-[#111111]" strokeWidth={1.5} />
                <h3 className="mt-4 font-serif text-lg font-semibold text-[#111111]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs text-[#52525B] leading-relaxed">
                  {pillar.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 10. Customer Reviews */}
      <section className="bg-[#F3F1EC] border-b border-[#E5E2DC] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
              Verified Wearers Across Pakistan
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
              Customer Reviews
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((rev, idx) => (
              <motion.blockquote
                key={rev.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.32,
                  delay: idx * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-white border border-[#E5E2DC] p-6 flex flex-col justify-between"
              >
                <p className="text-sm text-[#27272A] leading-relaxed">
                  &ldquo;{rev.quote}&rdquo;
                </p>
                <footer className="mt-6 pt-4 border-t border-[#F0EDE6]">
                  <p className="text-xs font-semibold text-[#111111]">{rev.name}</p>
                  <p className="text-[11px] text-[#52525B]">
                    {rev.city} · {rev.item}
                  </p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white border border-[#E5E2DC] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
        >
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.18em] uppercase text-[#52525B]">
              Lookbook & Restock Alerts
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
              Join the WARSI GARMENTS Dispatch
            </h2>
            <p className="mt-2 text-sm text-[#52525B]">
              Receive early notice on new denim washes, restocked shirt sizes, and seasonal lookbooks. Zero spam.
            </p>
          </div>

          {newsletterSubscribed ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center gap-2.5 px-5 py-3.5 bg-[#F3F1EC] border border-[#E5E2DC] text-xs font-medium text-[#111111]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#111111]" />
              <span>Thank you — you are on the WARSI GARMENTS list.</span>
            </motion.div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5 min-w-0 sm:min-w-[380px]"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 px-4 py-3 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
              />
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors whitespace-nowrap"
              >
                Subscribe
              </motion.button>
            </form>
          )}
        </motion.div>
      </section>
    </div>
  );
}
