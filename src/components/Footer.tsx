import React from 'react';
import { ActivePageView } from './Navbar';
import { buildWhatsAppUrl, formatPKR, WHATSAPP_DISPLAY } from '../utils/commerce';
import { useStore } from '../context/StoreContext';

interface FooterProps {
  onNavigateView: (view: ActivePageView, sectionId?: string) => void;
}

export function Footer({ onNavigateView }: FooterProps) {
  const { deliverySettings } = useStore();

  return (
    <footer className="bg-[#111111] text-[#E4E4E7] border-t border-[#27272A] print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-serif text-xl font-bold tracking-[0.12em] text-white">
            WARSI GARMENTS
          </p>
          <p className="mt-3 text-xs text-[#A1A1AA] leading-relaxed">
            Modern Style. Everyday Confidence. Contemporary Western denim and cotton shirts tailored for Pakistan with nationwide Cash on Delivery.
          </p>
          <p className="mt-4 text-xs text-[#D4D4D8]">
            Payment Method: Cash on Delivery Only
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white">
            Collections
          </h3>
          <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('storefront', 'shop-jeans')}
                className="hover:text-white transition-colors"
              >
                Men&apos;s & Women&apos;s Jeans
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('storefront', 'shop-shirts')}
                className="hover:text-white transition-colors"
              >
                Tailored & Oversized Shirts
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('storefront', 'new-arrivals')}
                className="hover:text-white transition-colors"
              >
                New Arrivals
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('storefront', 'best-sellers')}
                className="hover:text-white transition-colors"
              >
                Best Sellers
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white">
            Policies & Support
          </h3>
          <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('support')}
                className="hover:text-white transition-colors"
              >
                Size Guide & Fit Calculator
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('support')}
                className="hover:text-white transition-colors"
              >
                Shipping Policy ({formatPKR(deliverySettings.flatRatePkr)} COD)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('support')}
                className="hover:text-white transition-colors"
              >
                7-Day Exchange & Returns
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigateView('admin')}
                className="hover:text-white transition-colors"
              >
                Store Admin Console
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white">
            Contact Details
          </h3>
          <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
            <li>
              WhatsApp Orders & Support:{' '}
              <a
                href={buildWhatsAppUrl('Assalam-o-Alaikum WARSI GARMENTS!')}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-white underline underline-offset-4 hover:text-[#D6C7B2]"
              >
                {WHATSAPP_DISPLAY}
              </a>
            </li>
            <li>Location: Karachi, Pakistan</li>
            <li>Delivery Coverage: Karachi &amp; All Cities Across Pakistan</li>
            <li>Dispatch Hours: Mon–Sat, 10:00 AM – 8:00 PM PKT</li>
            <li>Currency: PKR (Rs.)</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#71717A]">
          <p>© {new Date().getFullYear()} WARSI GARMENTS. All rights reserved.</p>
          <p>Modern Style. Everyday Confidence.</p>
        </div>
      </div>
    </footer>
  );
}
