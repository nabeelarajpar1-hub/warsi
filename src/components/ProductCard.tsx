import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Product } from '../types';
import { formatPKR } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  preferredColorName?: string;
  preferredSize?: string;
}

export function ProductCard({
  product,
  onSelectProduct,
  preferredColorName,
  preferredSize,
}: ProductCardProps) {
  const { addToCart } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  useEffect(() => {
    if (!preferredColorName || preferredColorName === 'All') {
      setSelectedColorIdx(0);
      return;
    }
    const idx = product.colors.findIndex(
      (c) => c.name.toLowerCase() === preferredColorName.toLowerCase()
    );
    if (idx !== -1) {
      setSelectedColorIdx(idx);
    }
  }, [preferredColorName, product.colors]);

  const activeColor = product.colors[selectedColorIdx] || product.colors[0];
  const activeImage =
    (activeColor && product.colorImages?.[activeColor.name]) ||
    product.images[0];
  const hoverImage = product.images.find((img) => img && img !== activeImage);
  const defaultSize =
    preferredSize &&
    preferredSize !== 'All' &&
    product.sizes.includes(preferredSize as Product['sizes'][number])
      ? (preferredSize as Product['sizes'][number])
      : product.sizes.includes('M')
        ? 'M'
        : product.sizes[0] || 'M';

  const statusTag =
    product.stock <= 0
      ? 'Out of Stock'
      : product.isNewArrival
        ? 'New Arrival'
        : product.isBestSeller
          ? 'Best Seller'
          : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      className="group flex flex-col bg-white border border-[#E5E2DC] transition-shadow duration-200 hover:shadow-md"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3F1EC]">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="relative block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          aria-label={`View ${product.name}`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeImage}
              initial={{ opacity: 0.45 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.45 }}
              transition={{ duration: 0.16 }}
              className="w-full h-full"
            >
              <ResilientImage
                src={activeImage}
                alt={`${product.name} — ${activeColor?.name || product.subcategory}`}
                fallbackLabel={product.name}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </motion.div>
          </AnimatePresence>
          {hoverImage && (
            <ResilientImage
              src={hoverImage}
              alt={`${product.name} alternate view`}
              fallbackLabel={product.name}
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-hover:scale-[1.03]"
            />
          )}
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelectProduct(product)}
            className="flex-1 bg-white/95 backdrop-blur-xs text-[#111111] py-2 px-3 text-xs font-medium tracking-wide border border-[#E5E2DC] hover:bg-[#111111] hover:text-white transition-colors whitespace-nowrap"
          >
            Select Size
          </motion.button>
          <motion.button
            type="button"
            whileTap={product.stock > 0 ? { scale: 0.97 } : undefined}
            disabled={product.stock <= 0}
            onClick={() =>
              activeColor && addToCart(product, defaultSize, activeColor, 1)
            }
            className="bg-[#111111] text-white py-2 px-3 text-xs font-medium tracking-wide hover:bg-[#27272A] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            {product.stock > 0 ? `Quick Add (${defaultSize})` : 'Sold Out'}
          </motion.button>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#52525B]">
            <span className="truncate">
              {product.gender} · {product.subcategory}
            </span>
            {statusTag && (
              <span
                className={`shrink-0 font-medium ${
                  product.stock <= 0 ? 'text-[#991B1B]' : 'text-[#18181B]'
                }`}
              >
                {statusTag}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 font-sans text-base font-semibold text-[#111111] leading-snug">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="text-left hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
            >
              {product.name}
            </button>
          </h3>

          <p className="mt-1 font-mono text-[11px] text-[#71717A] truncate">
            Sizes: {product.sizes.join(' · ')}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F0EDE6] flex items-center justify-between gap-3">
          <span className="font-mono text-[15px] font-medium tabular-nums text-[#111111]">
            {formatPKR(product.pricePkr)}
          </span>

          <div className="flex items-center gap-1.5" aria-label="Available colours">
            {product.colors.map((color, idx) => (
              <motion.button
                key={color.name}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedColorIdx(idx)}
                title={color.name}
                aria-label={`Select colour ${color.name}`}
                aria-pressed={idx === selectedColorIdx}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  idx === selectedColorIdx
                    ? 'border-[#111111] ring-1 ring-[#111111] ring-offset-1 scale-110'
                    : 'border-[#D4D4D8] hover:scale-105'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
