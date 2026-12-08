import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { StoreProvider } from './context/StoreContext';
import { Product } from './types';
import { ActivePageView, Navbar } from './components/Navbar';
import { Storefront } from './components/Storefront';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { CheckoutView } from './components/CheckoutView';
import { SupportCenter } from './components/SupportCenter';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { ToastBanner } from './components/ToastBanner';

function WarsiStoreApp() {
  const [activeView, setActiveView] = useState<ActivePageView>('storefront');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigateView = (view: ActivePageView, sectionId?: string) => {
    setActiveView(view);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 90);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#111111]">
      <Navbar
        activeView={activeView}
        onNavigateView={handleNavigateView}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeView === 'storefront' && (
              <Storefront
                onSelectProduct={(p) => setSelectedProduct(p)}
                onNavigateView={handleNavigateView}
              />
            )}

            {activeView === 'checkout' && (
              <CheckoutView
                onBackToStore={() => handleNavigateView('storefront')}
                onGoToAdmin={() => handleNavigateView('admin')}
              />
            )}

            {activeView === 'support' && (
              <SupportCenter
                onBackToStore={() => handleNavigateView('storefront')}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
            )}

            {activeView === 'admin' && (
              <AdminDashboard
                onBackToStore={() => handleNavigateView('storefront')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigateView={handleNavigateView} />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onBuyNowCheckout={() => handleNavigateView('checkout')}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onProceedToCheckout={() => handleNavigateView('checkout')}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      <WhatsAppFloat />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <WarsiStoreApp />
      </StoreProvider>
    </MotionConfig>
  );
}
