import React, { useEffect, useState } from 'react';
import { MessageCircle, Minus, Plus, Ruler, X, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Product, ProductColorOption, ProductSize } from '../types';
import {
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  formatPKR,
  WHATSAPP_DISPLAY,
} from '../utils/commerce';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onBuyNowCheckout: () => void;
}

const JEANS_SIZE_GUIDE = [
  { size: 'XS', waist: '26–27"', hip: '35–36"', length: '39"' },
  { size: 'S', waist: '28–29"', hip: '37–38"', length: '40"' },
  { size: 'M', waist: '30–31"', hip: '39–40"', length: '40.5"' },
  { size: 'L', waist: '32–33"', hip: '41–42"', length: '41"' },
  { size: 'XL', waist: '34–35"', hip: '43–44"', length: '41.5"' },
  { size: 'XXL', waist: '36–38"', hip: '45–47"', length: '42"' },
];

const SHIRTS_SIZE_GUIDE = [
  { size: 'XS', chest: '34–35"', shoulder: '16.5"', length: '27"' },
  { size: 'S', chest: '36–37"', shoulder: '17.2"', length: '28"' },
  { size: 'M', chest: '38–39"', shoulder: '18.0"', length: '28.5"' },
  { size: 'L', chest: '40–41"', shoulder: '18.8"', length: '29.5"' },
  { size: 'XL', chest: '42–43"', shoulder: '19.5"', length: '30"' },
  { size: 'XXL', chest: '44–46"', shoulder: '20.5"', length: '31"' },
];

export function ProductModal({
  product,
  onClose,
  onBuyNowCheckout,
}: ProductModalProps) {
  const { addToCart } = useStore();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize>('M');
  const [selectedColor, setSelectedColor] = useState<ProductColorOption | null>(
    null
  );
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0] || 'M');
    setSelectedColor(product.colors[0] || null);
    setQuantity(1);
    setShowSizeGuide(false);
    setIsZoomed(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const activeColor = product ? selectedColor || product.colors[0] : undefined;
  const isLowerBody = product
    ? product.category.toLowerCase().includes('jean') ||
      product.category.toLowerCase().includes('trouser') ||
      product.category.toLowerCase().includes('chino')
    : false;
  const maxQty = product ? Math.max(1, product.stock) : 1;

  const handleSelectColor = (color: ProductColorOption) => {
    if (!product) return;
    setSelectedColor(color);
    const matchedImage = product.colorImages?.[color.name];
    if (matchedImage) {
      const idx = product.images.indexOf(matchedImage);
      if (idx !== -1) {
        setActiveImageIdx(idx);
      }
    }
  };

  const displayedImage = product
    ? product.images[activeImageIdx] ||
      (activeColor && product.colorImages?.[activeColor.name]) ||
      product.images[0]
    : '';

  const handleAddToBag = () => {
    if (!product || !activeColor) return;
    const added = addToCart(product, selectedSize, activeColor, quantity);
    if (added) onClose();
  };

  const handleBuyNow = () => {
    if (!product || !activeColor) return;
    const added = addToCart(product, selectedSize, activeColor, quantity);
    if (added) {
      onClose();
      onBuyNowCheckout();
    }
  };

  const whatsappUrl = product
    ? buildWhatsAppUrl(
        buildProductEnquiryMessage(product, selectedSize, activeColor)
      )
    : '#';

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl bg-[#FAF9F6] border border-[#E5E2DC] shadow-2xl max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="sticky top-3 float-right mr-3 mt-3 z-20 inline-flex items-center justify-center w-10 h-10 bg-white border border-[#E5E2DC] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left Gallery */}
              <div className="lg:col-span-6 bg-[#F3F1EC] p-4 sm:p-6 flex flex-col gap-3">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-white border border-[#E5E2DC]">
                  <button
                    type="button"
                    onClick={() => setIsZoomed((z) => !z)}
                    aria-label={isZoomed ? 'Zoom out image' : 'Zoom in image'}
                    className="block w-full h-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                    style={{ cursor: isZoomed ? 'zoom-out' : 'zoom-in' }}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={displayedImage}
                        initial={{ opacity: 0.35 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0.35 }}
                        transition={{ duration: 0.16 }}
                        className="w-full h-full"
                      >
                        <ResilientImage
                          src={displayedImage}
                          alt={`${product.name} (${activeColor?.name || ''}) view ${activeImageIdx + 1}`}
                          fallbackLabel={product.name}
                          className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
                            isZoomed ? 'scale-150' : 'scale-100'
                          }`}
                        />
                      </motion.div>
                    </AnimatePresence>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsZoomed((z) => !z)}
                    aria-label={isZoomed ? 'Zoom out' : 'Zoom in'}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/90 border border-[#E5E2DC] text-[11px] font-medium text-[#111111] hover:bg-white transition-colors"
                  >
                    {isZoomed ? (
                      <>
                        <ZoomOut className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Zoom</span>
                      </>
                    )}
                  </button>
                </div>

                {product.images.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {product.images.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`w-16 h-20 shrink-0 overflow-hidden border transition-opacity ${
                          idx === activeImageIdx
                            ? 'border-[#111111] opacity-100'
                            : 'border-[#E5E2DC] opacity-65 hover:opacity-100'
                        }`}
                        aria-label={`Show image ${idx + 1}`}
                      >
                        <ResilientImage
                          src={imgUrl}
                          alt={`${product.name} thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Contiguous Purchase Module */}
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-[#FAF9F6]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
                    <span>{product.gender}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.subcategory}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{product.sku}</span>
                  </div>

                  <h2
                    id="pdp-title"
                    className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#111111] leading-tight"
                  >
                    {product.name}
                  </h2>

                  <div className="mt-3 flex items-baseline justify-between gap-4 pb-4 border-b border-[#E5E2DC]">
                    <span className="font-mono text-2xl font-medium tabular-nums text-[#111111]">
                      {formatPKR(product.pricePkr)}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        product.stock > 5
                          ? 'text-[#18181B]'
                          : product.stock > 0
                            ? 'text-[#92400E]'
                            : 'text-[#991B1B]'
                      }`}
                    >
                      {product.stock > 0
                        ? `${product.stock} units in stock · Cash on Delivery`
                        : 'Currently Out of Stock'}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#3F3F46]">
                    {product.description}
                  </p>

                  <p className="mt-3 text-xs text-[#52525B]">
                    <strong className="font-medium text-[#111111]">Fabric & Craft:</strong>{' '}
                    {product.fabricDetails}
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">
                    <strong className="font-medium text-[#111111]">Fit Note:</strong>{' '}
                    {product.fitNotes}
                  </p>

                  {/* Colour Selector */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#111111]">
                        Colour: <span className="font-normal text-[#52525B]">{activeColor?.name}</span>
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      {product.colors.map((color) => {
                        const isSelected = activeColor?.name === color.name;
                        return (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => handleSelectColor(color)}
                            aria-pressed={isSelected}
                            className={`inline-flex items-center gap-2 px-3 py-2 text-xs border transition-colors min-h-[40px] ${
                              isSelected
                                ? 'border-[#111111] bg-white text-[#111111] font-medium'
                                : 'border-[#E5E2DC] bg-[#F3F1EC]/50 text-[#52525B] hover:border-[#111111]'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span>{color.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size Selector & Size Guide Toggle */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#111111]">
                        Size: <span className="font-normal text-[#52525B]">{selectedSize}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowSizeGuide((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] underline underline-offset-4 hover:text-[#52525B]"
                      >
                        <Ruler className="w-3.5 h-3.5" />
                        <span>{showSizeGuide ? 'Hide Size Guide' : 'Size Guide'}</span>
                      </button>
                    </div>

                    <div className="mt-2.5 grid grid-cols-6 gap-2">
                      {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as ProductSize[]).map(
                        (size) => {
                          const available = product.sizes.includes(size);
                          const isSelected = selectedSize === size;
                          return (
                            <motion.button
                              key={size}
                              type="button"
                              disabled={!available}
                              whileTap={available ? { scale: 0.96 } : undefined}
                              onClick={() => setSelectedSize(size)}
                              aria-pressed={isSelected}
                              className={`min-h-[42px] text-xs font-mono font-medium border transition-colors ${
                                !available
                                  ? 'border-[#E5E2DC] bg-[#F3F1EC] text-[#A1A1AA] line-through cursor-not-allowed'
                                  : isSelected
                                    ? 'border-[#111111] bg-[#111111] text-white'
                                    : 'border-[#D4D0C8] bg-white text-[#111111] hover:border-[#111111]'
                              }`}
                            >
                              {size}
                            </motion.button>
                          );
                        }
                      )}
                    </div>

                    <AnimatePresence initial={false}>
                      {showSizeGuide && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-3 p-3.5 bg-white border border-[#E5E2DC] overflow-x-auto"
                        >
                          <p className="text-xs font-medium text-[#111111] mb-2">
                            WARSI GARMENTS {isLowerBody ? 'Jeans & Chinos' : 'Shirts & T-Shirts'} Measurements (Inches)
                          </p>
                          <table className="w-full text-left text-xs font-mono tabular-nums">
                            <thead>
                              <tr className="border-b border-[#E5E2DC] text-[#52525B]">
                                <th className="py-1.5 pr-3">Size</th>
                                <th className="py-1.5 pr-3">{isLowerBody ? 'Waist' : 'Chest'}</th>
                                <th className="py-1.5 pr-3">{isLowerBody ? 'Hip' : 'Shoulder'}</th>
                                <th className="py-1.5">Length</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(isLowerBody ? JEANS_SIZE_GUIDE : SHIRTS_SIZE_GUIDE).map((row) => (
                                <tr key={row.size} className="border-b border-[#F3F1EC] last:border-0">
                                  <td className="py-1.5 pr-3 font-medium text-[#111111]">{row.size}</td>
                                  <td className="py-1.5 pr-3 text-[#3F3F46]">
                                    {'waist' in row ? row.waist : row.chest}
                                  </td>
                                  <td className="py-1.5 pr-3 text-[#3F3F46]">
                                    {'hip' in row ? row.hip : row.shoulder}
                                  </td>
                                  <td className="py-1.5 text-[#3F3F46]">{row.length}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Quantity Selector */}
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <span className="text-xs font-medium text-[#111111]">Quantity</span>
                    <div className="inline-flex items-center border border-[#D4D0C8] bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1 || product.stock <= 0}
                        aria-label="Decrease quantity"
                        className="w-10 h-10 inline-flex items-center justify-center text-[#111111] hover:bg-[#F3F1EC] disabled:opacity-40"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center font-mono text-sm tabular-nums">
                        {product.stock > 0 ? quantity : 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                        disabled={quantity >= maxQty || product.stock <= 0}
                        aria-label="Increase quantity"
                        className="w-10 h-10 inline-flex items-center justify-center text-[#111111] hover:bg-[#F3F1EC] disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Primary Purchase Actions */}
                <div className="mt-6 pt-5 border-t border-[#E5E2DC] space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <motion.button
                      type="button"
                      whileTap={product.stock > 0 ? { scale: 0.98 } : undefined}
                      disabled={product.stock <= 0}
                      onClick={handleAddToBag}
                      className="w-full py-3 px-5 border border-[#111111] bg-white text-[#111111] text-xs font-semibold tracking-wider uppercase hover:bg-[#F3F1EC] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                    >
                      {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={product.stock > 0 ? { scale: 0.98 } : undefined}
                      disabled={product.stock <= 0}
                      onClick={handleBuyNow}
                      className="w-full py-3 px-5 bg-[#111111] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                    >
                      Buy Now (COD)
                    </motion.button>
                  </div>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#E5E2DC] bg-[#F3F1EC] text-[#111111] text-xs font-medium hover:border-[#111111] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enquire on WhatsApp ({WHATSAPP_DISPLAY})</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Sticky Mobile Purchase Bar */}
            <div className="sticky bottom-0 z-20 lg:hidden bg-white border-t border-[#E5E2DC] px-4 py-3 flex items-center gap-2.5">
              <div className="min-w-0 pr-1">
                <p className="font-mono text-sm font-semibold tabular-nums text-[#111111]">
                  {formatPKR(product.pricePkr)}
                </p>
                <p className="text-[11px] text-[#52525B] truncate">
                  {selectedSize} · {activeColor?.name}
                </p>
              </div>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAddToBag}
                className="flex-1 py-2.5 px-3 border border-[#111111] bg-white text-[#111111] text-xs font-semibold uppercase tracking-wider disabled:opacity-45 whitespace-nowrap"
              >
                Add
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="flex-1 py-2.5 px-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-45 whitespace-nowrap"
              >
                Buy Now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
