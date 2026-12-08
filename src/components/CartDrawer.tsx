import React, { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  onProceedToCheckout,
}: CartDrawerProps) {
  const {
    cart,
    deliverySettings,
    cartSubtotalPkr,
    cartDeliveryPkr,
    cartGrandTotalPkr,
    updateCartItemQuantity,
    removeFromCart,
    validateCartStock,
    pushToast,
  } = useStore();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const freeShippingRemaining = Math.max(
    0,
    deliverySettings.freeShippingThresholdPkr - cartSubtotalPkr
  );
  const progressRatio =
    deliverySettings.freeShippingThresholdPkr > 0
      ? Math.min(1, cartSubtotalPkr / deliverySettings.freeShippingThresholdPkr)
      : 1;

  const handleCheckout = () => {
    const check = validateCartStock();
    if (!check.valid) {
      pushToast('error', check.issues.join(' '));
      return;
    }
    onClose();
    onProceedToCheckout();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            className="w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E5E2DC] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E2DC] bg-white">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#111111]" />
                <h2 className="font-serif text-lg font-semibold text-[#111111]">
                  Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="w-9 h-9 inline-flex items-center justify-center text-[#52525B] hover:text-[#111111] hover:bg-[#F3F1EC] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length > 0 && deliverySettings.freeShippingThresholdPkr > 0 && (
              <div className="px-6 py-3 bg-[#F3F1EC] border-b border-[#E5E2DC] text-xs text-[#3F3F46] space-y-2">
                {freeShippingRemaining === 0 ? (
                  <span className="block font-medium text-[#111111]">
                    Free Delivery Unlocked Across Pakistan (Cash on Delivery)
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="font-mono font-medium text-[#111111] tabular-nums">
                      {formatPKR(freeShippingRemaining)}
                    </strong>{' '}
                    more for Free Delivery across Pakistan.
                  </span>
                )}
                <div
                  className="w-full h-1.5 bg-[#E5E2DC] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={Math.round(progressRatio * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <motion.div
                    initial={false}
                    animate={{ scaleX: progressRatio }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full origin-left bg-[#111111]"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag
                    className="w-10 h-10 mx-auto text-[#A1A1AA]"
                    strokeWidth={1.25}
                  />
                  <p className="mt-3 font-serif text-lg text-[#111111]">
                    Your bag is currently empty
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">
                    Explore our tailored Western denim and cotton shirts.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 bg-[#111111] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#27272A] transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.map((item) => (
                    <motion.div
                      key={item.cartKey}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="flex gap-4 pb-4 border-b border-[#E5E2DC] last:border-0"
                    >
                      <div className="w-20 h-24 shrink-0 bg-[#F3F1EC] border border-[#E5E2DC] overflow-hidden">
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          fallbackLabel={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#111111] truncate">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartKey)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#71717A] hover:text-[#991B1B] p-1 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#52525B]">
                            Size: {item.selectedSize} · Colour: {item.selectedColor.name}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[#D4D0C8] bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartItemQuantity(item.cartKey, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#F3F1EC] transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center font-mono text-xs tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartItemQuantity(item.cartKey, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#F3F1EC] transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-mono text-sm font-medium tabular-nums text-[#111111]">
                            {formatPKR(item.pricePkr * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-[#E5E2DC] bg-white space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#52525B]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#111111]">
                      {formatPKR(cartSubtotalPkr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#52525B]">
                    <span>Delivery Charges (COD)</span>
                    <span className="font-mono tabular-nums text-[#111111]">
                      {cartDeliveryPkr === 0 ? 'FREE' : formatPKR(cartDeliveryPkr)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#F0EDE6] flex justify-between text-sm font-semibold text-[#111111]">
                    <span>Grand Total (PKR)</span>
                    <span className="font-mono tabular-nums">
                      {formatPKR(cartGrandTotalPkr)}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-5 bg-[#111111] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors"
                >
                  Proceed to Cash on Delivery Checkout
                </motion.button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
