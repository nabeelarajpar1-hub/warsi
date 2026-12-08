import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { formatPKR, WHATSAPP_DISPLAY } from '../utils/commerce';

export type ActivePageView = 'storefront' | 'checkout' | 'support' | 'admin';

interface NavbarProps {
  activeView: ActivePageView;
  onNavigateView: (view: ActivePageView, sectionId?: string) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

export function Navbar({
  activeView,
  onNavigateView,
  onOpenCart,
  onOpenSearch,
}: NavbarProps) {
  const { cartCount, deliverySettings } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (view: ActivePageView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateView(view, sectionId);
  };

  return (
    <>
      <AnimatePresence initial={false}>
        {showAnnouncement && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="print:hidden bg-[#111111] text-[#FAF9F6] text-xs py-2 px-4 border-b border-[#27272A]"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <p className="truncate text-center flex-1 tracking-wide">
                Karachi, Pakistan · Cash on Delivery Nationwide · Free Delivery Above{' '}
                <span className="font-mono">
                  {formatPKR(deliverySettings.freeShippingThresholdPkr)}
                </span>{' '}
                · WhatsApp {WHATSAPP_DISPLAY}
              </p>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="text-[#A1A1AA] hover:text-white shrink-0 p-0.5 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="print:hidden sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => handleLinkClick('storefront')}
            className="font-serif text-lg sm:text-xl font-bold tracking-[0.12em] text-[#111111] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            WARSI GARMENTS
          </motion.button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#3F3F46]"
          >
            <button
              type="button"
              onClick={() => handleLinkClick('storefront', 'shop-jeans')}
              className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Jeans
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('storefront', 'shop-shirts')}
              className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Shirts & Tees
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('storefront', 'shop-chinos')}
              className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Chinos & Trousers
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('support')}
              className={`hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'support' ? 'text-[#111111] underline' : ''
              }`}
            >
              Support
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={`hover:text-[#111111] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'admin' ? 'text-[#111111] underline' : ''
              }`}
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: Search + Primary Bag Action + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={onOpenSearch}
              aria-label="Search products"
              className="inline-flex items-center justify-center w-10 h-10 border border-[#E5E2DC] bg-white text-[#111111] hover:border-[#111111] transition-colors shrink-0"
            >
              <Search className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#111111] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <motion.span
                key={cartCount}
                initial={{ scale: 0.85, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono tabular-nums"
              >
                Bag ({cartCount})
              </motion.span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-[#E5E2DC] bg-white text-[#111111]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden border-t border-[#E5E2DC] bg-[#FAF9F6] px-4 py-4 space-y-1"
            >
              <button
                type="button"
                onClick={() => handleLinkClick('storefront', 'shop-jeans')}
                className="block w-full text-left py-2.5 px-2 text-sm font-medium text-[#111111] hover:bg-[#F3F1EC]"
              >
                Shop Jeans
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('storefront', 'shop-shirts')}
                className="block w-full text-left py-2.5 px-2 text-sm font-medium text-[#111111] hover:bg-[#F3F1EC]"
              >
                Shop Shirts &amp; T-Shirts
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('storefront', 'shop-chinos')}
                className="block w-full text-left py-2.5 px-2 text-sm font-medium text-[#111111] hover:bg-[#F3F1EC]"
              >
                Shop Chinos &amp; Trousers
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('support')}
                className="block w-full text-left py-2.5 px-2 text-sm font-medium text-[#111111] hover:bg-[#F3F1EC]"
              >
                Customer Support & Size Guide
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('admin')}
                className="block w-full text-left py-2.5 px-2 text-sm font-medium text-[#111111] hover:bg-[#F3F1EC]"
              >
                Admin Dashboard
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
