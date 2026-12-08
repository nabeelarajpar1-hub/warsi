import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  PackageSearch,
  RefreshCw,
  Ruler,
  Search,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import {
  buildWhatsAppUrl,
  formatPKR,
  recommendGarmentSize,
  WHATSAPP_DISPLAY,
} from '../utils/commerce';

interface SupportCenterProps {
  onBackToStore: () => void;
  onSelectProduct: (product: Product) => void;
}

type SupportTab = 'size' | 'availability' | 'delivery' | 'returns';

export function SupportCenter({
  onBackToStore,
  onSelectProduct,
}: SupportCenterProps) {
  const { products, orders, deliverySettings } = useStore();
  const [activeTab, setActiveTab] = useState<SupportTab>('size');

  // Size recommendation state
  const [garmentType, setGarmentType] = useState<'Jeans' | 'Shirts'>('Jeans');
  const [primaryMeasure, setPrimaryMeasure] = useState<string>('31');
  const [secondaryMeasure, setSecondaryMeasure] = useState<string>('40');
  const [heightCm, setHeightCm] = useState<string>('175');
  const [fitPreference, setFitPreference] = useState<'Fitted' | 'Regular' | 'Relaxed'>('Regular');

  // Availability lookup state
  const [searchQuery, setSearchQuery] = useState('');
  const [colorFilter, setColorFilter] = useState('All');

  // Order lookup state
  const [orderLookupId, setOrderLookupId] = useState('');
  const [lookedUpOrderId, setLookedUpOrderId] = useState('');

  const recommendation = useMemo(() => {
    const primary = Number(primaryMeasure);
    const secondary = Number(secondaryMeasure);
    const height = Number(heightCm);
    if (!Number.isFinite(primary) || primary <= 0 || !Number.isFinite(height) || height <= 0) {
      return null;
    }
    return recommendGarmentSize({
      garmentType,
      primaryMeasureInches: primary,
      secondaryMeasureInches: Number.isFinite(secondary) && secondary > 0 ? secondary : undefined,
      heightCm: height,
      fitPreference,
    });
  }, [garmentType, primaryMeasure, secondaryMeasure, heightCm, fitPreference]);

  const matchingCatalogItems = useMemo(() => {
    if (!recommendation) return [];
    return products
      .filter(
        (p) =>
          p.category.toLowerCase().includes(garmentType === 'Jeans' ? 'jean' : 'shirt') &&
          p.sizes.includes(recommendation.recommendedSize) &&
          p.stock > 0
      )
      .slice(0, 3);
  }, [products, garmentType, recommendation]);

  const allColors = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => set.add(c.name)));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredAvailability = useMemo(() => {
    return products.filter((p) => {
      const matchesText =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.subcategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesColor =
        colorFilter === 'All' || p.colors.some((c) => c.name === colorFilter);
      return matchesText && matchesColor;
    });
  }, [products, searchQuery, colorFilter]);

  const matchedDemoOrder = useMemo(() => {
    if (!lookedUpOrderId.trim()) return null;
    return (
      orders.find(
        (o) => o.id.toLowerCase() === lookedUpOrderId.trim().toLowerCase()
      ) || null
    );
  }, [orders, lookedUpOrderId]);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={onBackToStore}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#52525B] hover:text-[#111111] mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Storefront</span>
      </button>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E2DC]">
        <div>
          <p className="text-xs tracking-widest uppercase text-[#52525B]">
            WARSI GARMENTS Client Care
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#111111]">
            Customer Support & Fit Concierge
          </h1>
          <p className="mt-2 text-sm text-[#52525B] max-w-2xl">
            Get accurate size recommendations from your exact body measurements, inspect live store colour & stock availability, or connect directly with our team on WhatsApp.
          </p>
        </div>

        <a
          href={buildWhatsAppUrl(
            'Assalam-o-Alaikum WARSI GARMENTS Support, I need assistance with sizing or an order.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#111111] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp Support ({WHATSAPP_DISPLAY})</span>
        </a>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E5E2DC] pb-4">
        <button
          type="button"
          onClick={() => setActiveTab('size')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border transition-colors ${
            activeTab === 'size'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
          }`}
        >
          <Ruler className="w-3.5 h-3.5" />
          <span>Size Recommendation</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('availability')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border transition-colors ${
            activeTab === 'availability'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Colour & Stock Availability</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('delivery')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border transition-colors ${
            activeTab === 'delivery'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Delivery & COD FAQs</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('returns')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border transition-colors ${
            activeTab === 'returns'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Order Help & Returns</span>
        </button>
      </div>

      {/* Tab 1: Size Recommendation */}
      {activeTab === 'size' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white border border-[#E5E2DC] p-6 space-y-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#111111]">
                Measurement Fit Calculator
              </h2>
              <p className="mt-1 text-xs text-[#52525B]">
                Enter your measurements in inches and height in cm for an exact WARSI GARMENTS size recommendation.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111111] mb-2">
                Garment Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Jeans', 'Shirts'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setGarmentType(type);
                      if (type === 'Jeans') {
                        setPrimaryMeasure('31');
                        setSecondaryMeasure('40');
                      } else {
                        setPrimaryMeasure('39');
                        setSecondaryMeasure('18');
                      }
                    }}
                    className={`py-2.5 text-xs font-medium border ${
                      garmentType === type
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-[#FAF9F6] text-[#3F3F46] border-[#E5E2DC]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="measure-primary"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  {garmentType === 'Jeans' ? 'Waist (inches)' : 'Chest (inches)'}
                </label>
                <input
                  id="measure-primary"
                  type="number"
                  min={22}
                  max={56}
                  step="0.5"
                  value={primaryMeasure}
                  onChange={(e) => setPrimaryMeasure(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label
                  htmlFor="measure-secondary"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  {garmentType === 'Jeans'
                    ? 'Hip (inches, optional)'
                    : 'Shoulder (inches, optional)'}
                </label>
                <input
                  id="measure-secondary"
                  type="number"
                  min={14}
                  max={60}
                  step="0.5"
                  value={secondaryMeasure}
                  onChange={(e) => setSecondaryMeasure(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="measure-height"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Height (cm)
                </label>
                <input
                  id="measure-height"
                  type="number"
                  min={140}
                  max={215}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111111] mb-1.5">
                  Fit Preference
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Fitted', 'Regular', 'Relaxed'] as const).map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setFitPreference(pref)}
                      className={`py-2.5 text-xs border ${
                        fitPreference === pref
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FAF9F6] text-[#3F3F46] border-[#E5E2DC]'
                      }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#F3F1EC] border border-[#E5E2DC] p-6 flex flex-col justify-between">
            {recommendation ? (
              <div>
                <p className="text-xs uppercase tracking-widest text-[#52525B]">
                  Recommended Fit
                </p>
                <div className="mt-3 flex items-baseline gap-4">
                  <span className="font-serif text-5xl font-bold text-[#111111]">
                    {recommendation.recommendedSize}
                  </span>
                  {recommendation.alternativeSize && (
                    <span className="text-xs text-[#52525B]">
                      Alternative for extra room:{' '}
                      <strong className="font-mono text-[#111111]">
                        {recommendation.alternativeSize}
                      </strong>
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm text-[#18181B] leading-relaxed">
                  {recommendation.summary}
                </p>
                <p className="mt-2 text-xs text-[#52525B] leading-relaxed">
                  {recommendation.measurementsNote}
                </p>

                {matchingCatalogItems.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-[#E5E2DC]">
                    <p className="text-xs font-medium text-[#111111] mb-3">
                      In-Stock {garmentType} Available in Size {recommendation.recommendedSize}
                    </p>
                    <div className="space-y-2">
                      {matchingCatalogItems.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="w-full flex items-center justify-between p-3 bg-white border border-[#E5E2DC] hover:border-[#111111] text-left transition-colors"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#111111]">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#52525B]">
                              {item.subcategory} · {item.stock} in stock
                            </p>
                          </div>
                          <span className="font-mono text-xs font-medium text-[#111111]">
                            {formatPKR(item.pricePkr)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#52525B]">
                Enter valid positive measurements to receive a size recommendation.
              </p>
            )}

            <div className="mt-6 pt-4 border-t border-[#E5E2DC] flex items-center justify-between gap-4">
              <span className="text-xs text-[#52525B]">
                Need human sizing verification?
              </span>
              <a
                href={buildWhatsAppUrl(
                  `Assalam-o-Alaikum WARSI GARMENTS, I am looking at ${garmentType}. My ${
                    garmentType === 'Jeans' ? 'waist' : 'chest'
                  } is ${primaryMeasure}" and height is ${heightCm}cm (${fitPreference} fit). Please confirm my best size.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#111111] underline underline-offset-4 hover:text-[#52525B]"
              >
                Ask Stylist on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Live Colour & Stock Availability */}
      {activeTab === 'availability' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name, fit, or SKU (e.g. Baggy, Formal, WG-DNM-101)"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <select
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              aria-label="Filter by colour"
              className="px-4 py-2.5 text-sm bg-white border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
            >
              {allColors.map((color) => (
                <option key={color} value={color}>
                  Colour: {color}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-[#E5E2DC] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E2DC] bg-[#F3F1EC] text-[#3F3F46]">
                  <th className="py-3 px-4 font-semibold">SKU & Product</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Colours</th>
                  <th className="py-3 px-4 font-semibold">Sizes</th>
                  <th className="py-3 px-4 font-semibold">Stock</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAvailability.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#52525B]">
                      No matching products found in current catalog.
                    </td>
                  </tr>
                ) : (
                  filteredAvailability.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#F0EDE6] last:border-0 hover:bg-[#FAF9F6]"
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#111111]">{item.name}</p>
                        <p className="font-mono text-[11px] text-[#71717A]">{item.sku}</p>
                      </td>
                      <td className="py-3 px-4 text-[#3F3F46]">
                        {item.gender} · {item.subcategory}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {item.colors.map((c) => (
                            <span
                              key={c.name}
                              className="inline-flex items-center gap-1 text-[11px] text-[#3F3F46]"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: c.hex }}
                              />
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[#3F3F46]">
                        {item.sizes.join(', ')}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums">
                        <span
                          className={
                            item.stock > 0
                              ? 'text-[#111111] font-medium'
                              : 'text-[#991B1B] font-medium'
                          }
                        >
                          {item.stock > 0 ? `${item.stock} units` : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#111111]">
                        {formatPKR(item.pricePkr)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="px-3 py-1.5 bg-[#111111] text-white text-[11px] font-medium hover:bg-[#27272A]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Delivery & COD FAQs */}
      {activeTab === 'delivery' && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              q: 'How does Cash on Delivery (COD) work across Pakistan?',
              a: `WARSI GARMENTS operates strictly on Cash on Delivery across Pakistan. You pay the exact grand total in PKR directly to our courier rider upon parcel arrival.`,
            },
            {
              q: 'What are the delivery charges and free shipping threshold?',
              a: `Standard flat nationwide delivery is ${formatPKR(
                deliverySettings.flatRatePkr
              )}. Orders of ${formatPKR(
                deliverySettings.freeShippingThresholdPkr
              )} or above qualify for complimentary delivery.`,
            },
            {
              q: 'How long does delivery take?',
              a: `Dispatched from Karachi, Pakistan (${deliverySettings.estimatedDays}). Orders within Karachi typically arrive within 1–2 working days; Lahore, Islamabad, Rawalpindi, and nationwide cities within 2–4 working days.`,
            },
            {
              q: 'Do you confirm COD orders before dispatch?',
              a: `Yes. Every Cash on Delivery order is verified on your provided mobile or WhatsApp number (${WHATSAPP_DISPLAY}) prior to dispatch so your address and sizing are 100% accurate.`,
            },
          ].map((faq) => (
            <div key={faq.q} className="bg-white border border-[#E5E2DC] p-6">
              <h3 className="font-serif text-lg font-semibold text-[#111111]">
                {faq.q}
              </h3>
              <p className="mt-2 text-sm text-[#52525B] leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Order Assistance & Returns */}
      {activeTab === 'returns' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white border border-[#E5E2DC] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <PackageSearch className="w-4 h-4 text-[#111111]" />
              <h2 className="font-serif text-xl font-semibold text-[#111111]">
                Order Reference Lookup
              </h2>
            </div>
            <p className="text-xs text-[#52525B] leading-relaxed">
              For customer privacy, order records are protected in Firestore and only visible to authenticated store admins or via direct WhatsApp verification.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLookedUpOrderId(orderLookupId);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={orderLookupId}
                onChange={(e) => setOrderLookupId(e.target.value)}
                placeholder="Enter your Order ID"
                className="flex-1 px-3 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#27272A]"
              >
                Check
              </button>
            </form>

            {lookedUpOrderId && (
              <div className="p-4 bg-[#F3F1EC] border border-[#E5E2DC] text-xs">
                {matchedDemoOrder ? (
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#111111]">
                      Reference: <span className="font-mono">{matchedDemoOrder.id}</span>
                    </p>
                    <p className="text-[#3F3F46]">
                      Status: <strong>{matchedDemoOrder.status}</strong>
                    </p>
                    <p className="text-[#3F3F46]">
                      Total (COD):{' '}
                      <span className="font-mono">
                        {formatPKR(matchedDemoOrder.grandTotalPkr)}
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="font-medium text-[#111111]">
                      No local order found matching "{lookedUpOrderId}".
                    </p>
                    <p className="text-[#52525B]">
                      If you placed your order directly via WhatsApp, click below to check live dispatch status with our team.
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        `Assalam-o-Alaikum WARSI GARMENTS, please share the status of my order reference: ${lookedUpOrderId}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#111111] underline underline-offset-4"
                    >
                      Check Order on WhatsApp ({WHATSAPP_DISPLAY})
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-[#F3F1EC] border border-[#E5E2DC] p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#111111]">
              7-Day Exchange & Return Policy
            </h2>
            <ul className="space-y-2.5 text-sm text-[#3F3F46] list-disc pl-5">
              <li>
                Unworn, unwashed garments with original WARSI GARMENTS hangtags may be exchanged for another size or colour within <strong>7 days</strong> of delivery.
              </li>
              <li>
                In case of a manufacturing defect or wrong item dispatched, WARSI GARMENTS covers 100% of return courier charges.
              </li>
              <li>
                To initiate a size exchange or return, message our WhatsApp support line at{' '}
                <strong className="font-mono text-[#111111]">{WHATSAPP_DISPLAY}</strong> with your order details and a quick photo of the garment tag.
              </li>
            </ul>
            <div className="pt-3">
              <a
                href={buildWhatsAppUrl(
                  'Assalam-o-Alaikum WARSI GARMENTS, I would like to request a size exchange or return assistance.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#27272A]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Request Exchange on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
