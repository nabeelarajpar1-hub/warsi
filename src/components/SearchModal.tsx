import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { formatPKR } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchModal({
  isOpen,
  onClose,
  onSelectProduct,
}: SearchModalProps) {
  const { products, categories } = useStore();
  const [queryText, setQueryText] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCat !== 'All' && p.category !== selectedCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
      );
    });
  }, [products, queryText, selectedCat]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 backdrop-blur-[2px] p-4 sm:pt-16 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Search WARSI GARMENTS Catalog"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-3xl bg-[#FAF9F6] border border-[#E5E2DC] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-5 py-4 bg-white border-b border-[#E5E2DC]">
              <Search className="w-4 h-4 text-[#52525B] shrink-0" />
              <input
                type="text"
                autoFocus
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search jeans, shirts, t-shirts, chinos, colour, or SKU..."
                className="flex-1 bg-transparent text-sm text-[#111111] placeholder:text-[#71717A] focus:outline-none"
              />
              {queryText && (
                <button
                  type="button"
                  onClick={() => setQueryText('')}
                  className="text-xs text-[#52525B] hover:text-[#111111]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 text-[#52525B] hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 bg-[#F3F1EC] border-b border-[#E5E2DC] flex flex-wrap items-center gap-1.5">
              {['All', ...categories.map((c) => c.label)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`px-3 py-1 text-xs border transition-colors ${
                    selectedCat === cat
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#3F3F46] border-[#E5E2DC] hover:border-[#111111]'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <span className="ml-auto font-mono text-[11px] text-[#52525B] tabular-nums">
                {results.length} item{results.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#E5E2DC]">
              {results.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#52525B]">
                  No matching garments found. Try searching &ldquo;Straight&rdquo;, &ldquo;Chinos&rdquo;, &ldquo;Black&rdquo;, or &ldquo;T-Shirt&rdquo;.
                </div>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(item);
                    }}
                    className="w-full flex items-center gap-4 px-5 py-3.5 bg-white hover:bg-[#FAF9F6] text-left transition-colors"
                  >
                    <div className="w-14 h-16 bg-[#F3F1EC] border border-[#E5E2DC] shrink-0 overflow-hidden">
                      <ResilientImage
                        src={item.images[0]}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#52525B] truncate">
                        {item.gender} · {item.category} · {item.subcategory}
                      </p>
                      <p className="text-sm font-semibold text-[#111111] truncate">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#71717A] truncate">
                        Colours: {item.colors.map((c) => c.name).join(', ')} · Sizes:{' '}
                        {item.sizes.join('/')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-medium tabular-nums text-[#111111]">
                        {formatPKR(item.pricePkr)}
                      </p>
                      <p className="text-[11px] text-[#52525B]">
                        {item.stock > 0 ? `${item.stock} in stock` : 'Sold Out'}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
