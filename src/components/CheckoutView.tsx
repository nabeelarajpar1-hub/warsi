import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  MessageCircle,
  Printer,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CustomerOrderInput, OrderRecord } from '../types';
import {
  buildCodWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatPKR,
  isValidPakistanPhone,
  PAKISTAN_CITIES,
  WHATSAPP_DISPLAY,
} from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface CheckoutViewProps {
  onBackToStore: () => void;
  onGoToAdmin: () => void;
}

export function CheckoutView({ onBackToStore, onGoToAdmin }: CheckoutViewProps) {
  const {
    cart,
    deliverySettings,
    cartSubtotalPkr,
    cartDeliveryPkr,
    cartGrandTotalPkr,
    validateCartStock,
    submitOrderToFirestore,
    pushToast,
  } = useStore();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Karachi');
  const [customCity, setCustomCity] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [instructions, setInstructions] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const resolvedCity = city === 'Other City' ? customCity.trim() : city;

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 3) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!isValidPakistanPhone(mobile)) {
      nextErrors.mobile =
        'Enter a valid Pakistani mobile number (e.g. 03001234567 or +923001234567).';
    }
    if (!isValidPakistanPhone(whatsapp)) {
      nextErrors.whatsapp =
        'Enter a valid Pakistani WhatsApp number for COD verification.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address or leave it blank.';
    }
    if (!resolvedCity) {
      nextErrors.city = 'Please enter your delivery city.';
    }
    if (!area.trim()) {
      nextErrors.area = 'Please enter your sector, block, or neighbourhood area.';
    }
    if (!address.trim() || address.trim().length < 8) {
      nextErrors.address = 'Please enter your complete home delivery address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = (): CustomerOrderInput => ({
    fullName: fullName.trim(),
    mobile: mobile.trim(),
    whatsapp: whatsapp.trim(),
    email: email.trim(),
    city: resolvedCity,
    area: area.trim(),
    address: address.trim(),
    postalCode: postalCode.trim(),
    instructions: instructions.trim(),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const stockCheck = validateCartStock();
    if (!stockCheck.valid) {
      pushToast('error', stockCheck.issues.join(' '));
      return;
    }

    if (!validateForm()) {
      pushToast('error', 'Please review the highlighted checkout fields.');
      return;
    }

    setSubmitting(true);
    const result = await submitOrderToFirestore(buildPayload());
    setSubmitting(false);

    if (!result.ok || !result.order) {
      const errMsg = result.error || 'Could not save order to Firestore.';
      setSubmitError(errMsg);
      pushToast('error', errMsg);
      return;
    }

    setConfirmedOrder(result.order);
  };

  // Post-submission Confirmed Firestore Order State
  if (confirmedOrder) {
    const whatsappOrderUrl = buildWhatsAppUrl(
      buildCodWhatsAppOrderMessage({
        orderId: confirmedOrder.id,
        customer: confirmedOrder.customer,
        items: confirmedOrder.items,
        subtotalPkr: confirmedOrder.subtotalPkr,
        deliveryChargePkr: confirmedOrder.deliveryChargePkr,
        grandTotalPkr: confirmedOrder.grandTotalPkr,
      })
    );

    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white border border-[#E5E2DC] p-6 sm:p-10 space-y-6">
          <div className="p-4 bg-[#F3F1EC] border border-[#111111] flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
            <div className="text-xs text-[#18181B] leading-relaxed">
              <p className="font-semibold">
                Order Saved — Cash on Delivery ({confirmedOrder.status})
              </p>
              <p className="mt-1 text-[#3F3F46]">
                Your order has been recorded with WARSI GARMENTS (Karachi, Pakistan). You can also send this summary on WhatsApp for faster dispatch confirmation.
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-mono text-[#52525B]">
              Order ID: {confirmedOrder.id}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#111111]">
              Thank You, {confirmedOrder.customer.fullName}
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#FAF9F6] border border-[#E5E2DC] text-xs">
            <div>
              <p className="font-semibold text-[#111111]">Delivery Recipient</p>
              <p className="mt-1 text-[#3F3F46]">{confirmedOrder.customer.fullName}</p>
              <p className="text-[#52525B] font-mono">
                Mobile: {confirmedOrder.customer.mobile}
              </p>
              <p className="text-[#52525B] font-mono">
                WhatsApp: {confirmedOrder.customer.whatsapp}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#111111]">Shipping Address</p>
              <p className="mt-1 text-[#3F3F46]">
                {confirmedOrder.customer.address}
              </p>
              <p className="text-[#52525B]">
                {confirmedOrder.customer.area}, {confirmedOrder.customer.city}
                {confirmedOrder.customer.postalCode
                  ? ` (${confirmedOrder.customer.postalCode})`
                  : ''}
              </p>
            </div>
          </div>

          <div className="border-t border-b border-[#E5E2DC] py-4 space-y-2.5 text-xs">
            {confirmedOrder.items.map((item) => (
              <div
                key={item.cartKey}
                className="flex items-center justify-between gap-4"
              >
                <span className="text-[#27272A]">
                  {item.name} — {item.selectedSize} / {item.selectedColor.name} ×{' '}
                  {item.quantity}
                </span>
                <span className="font-mono tabular-nums text-[#111111]">
                  {formatPKR(item.pricePkr * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[#52525B]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">
                {formatPKR(confirmedOrder.subtotalPkr)}
              </span>
            </div>
            <div className="flex justify-between text-[#52525B]">
              <span>Cash on Delivery Fee</span>
              <span className="font-mono tabular-nums">
                {confirmedOrder.deliveryChargePkr === 0
                  ? 'FREE'
                  : formatPKR(confirmedOrder.deliveryChargePkr)}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E5E2DC] flex justify-between text-base font-semibold text-[#111111]">
              <span>Grand Total (Cash on Delivery)</span>
              <span className="font-mono tabular-nums">
                {formatPKR(confirmedOrder.grandTotalPkr)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 print:hidden">
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#111111] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm on WhatsApp ({WHATSAPP_DISPLAY})</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-5 border border-[#111111] bg-white text-[#111111] text-xs font-medium uppercase tracking-wider hover:bg-[#F3F1EC] transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save Receipt</span>
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="py-3.5 px-5 border border-[#D4D0C8] bg-white text-[#111111] text-xs font-medium uppercase tracking-wider hover:border-[#111111]"
            >
              Return to Store
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={onBackToStore}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#52525B] hover:text-[#111111] mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Continue Shopping</span>
      </button>

      {cart.length === 0 ? (
        <div className="bg-white border border-[#E5E2DC] p-12 text-center">
          <h1 className="font-serif text-2xl font-semibold text-[#111111]">
            Your Shopping Bag is Empty
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Add jeans, shirts, t-shirts, or chinos from the WARSI GARMENTS catalog before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="mt-6 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Browse Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Checkout Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E5E2DC] p-6 sm:p-8 space-y-6"
          >
            <div className="pb-4 border-b border-[#E5E2DC]">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
                Cash on Delivery Checkout
              </h1>
              <p className="mt-1 text-xs text-[#52525B]">
                Dispatched from Karachi, Pakistan · {deliverySettings.estimatedDays}
              </p>
            </div>

            {submitError && (
              <div className="p-4 bg-[#FEF2F2] border border-[#991B1B]/40 space-y-2.5 text-xs text-[#7F1D1D]">
                <p className="font-semibold">Unable to Save Order to Firestore</p>
                <p>{submitError}</p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={buildWhatsAppUrl(
                      buildCodWhatsAppOrderMessage({
                        orderId: `WA-${Date.now().toString().slice(-6)}`,
                        customer: buildPayload(),
                        items: cart,
                        subtotalPkr: cartSubtotalPkr,
                        deliveryChargePkr: cartDeliveryPkr,
                        grandTotalPkr: cartGrandTotalPkr,
                      })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#111111] text-white font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Send Order Directly on WhatsApp ({WHATSAPP_DISPLAY})</span>
                  </a>
                  <button
                    type="button"
                    onClick={onGoToAdmin}
                    className="underline font-medium text-[#7F1D1D]"
                  >
                    Check Admin / Rules
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="co-fullname"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Customer Full Name *
                </label>
                <input
                  id="co-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Usman Ahmed Warsi"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#991B1B]">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-mobile"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Mobile Number *
                </label>
                <input
                  id="co-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="03001234567"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
                {errors.mobile && (
                  <p className="mt-1 text-xs text-[#991B1B]">{errors.mobile}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="co-whatsapp"
                    className="text-xs font-medium text-[#111111]"
                  >
                    WhatsApp Number *
                  </label>
                  <button
                    type="button"
                    onClick={() => setWhatsapp(mobile)}
                    className="text-[11px] underline text-[#52525B] hover:text-[#111111]"
                  >
                    Same as mobile
                  </button>
                </div>
                <input
                  id="co-whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="03001234567"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
                {errors.whatsapp && (
                  <p className="mt-1 text-xs text-[#991B1B]">{errors.whatsapp}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="co-email"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Email Address (Optional)
                </label>
                <input
                  id="co-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#991B1B]">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-city"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  City *
                </label>
                <select
                  id="co-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {city === 'Other City' && (
                  <input
                    type="text"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="Enter city name"
                    className="mt-2 w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                  />
                )}
                {errors.city && (
                  <p className="mt-1 text-xs text-[#991B1B]">{errors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-area"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Area / Sector / Block *
                </label>
                <input
                  id="co-area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. DHA Phase 6 / Gulshan-e-Iqbal"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
                {errors.area && (
                  <p className="mt-1 text-xs text-[#991B1B]">{errors.area}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="co-address"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Complete Home Delivery Address *
                </label>
                <textarea
                  id="co-address"
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat number, Street / Lane, Nearest Landmark"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#991B1B]">{errors.address}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-postal"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Postal Code (Optional)
                </label>
                <input
                  id="co-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="e.g. 75500"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-instructions"
                  className="block text-xs font-medium text-[#111111] mb-1.5"
                >
                  Delivery Instructions (Optional)
                </label>
                <input
                  id="co-instructions"
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. Call before arrival"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="p-4 bg-[#F3F1EC] border border-[#111111] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Banknote className="w-5 h-5 text-[#111111]" />
                <div>
                  <p className="text-xs font-semibold text-[#111111]">
                    Payment Method: Cash on Delivery (COD Only)
                  </p>
                  <p className="text-[11px] text-[#52525B]">
                    Pay in Pakistani Rupees (PKR) when your parcel arrives at your doorstep.
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-medium text-[#111111]">
                {formatPKR(cartGrandTotalPkr)}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 bg-[#111111] text-white text-xs font-semibold tracking-widest uppercase hover:bg-[#27272A] disabled:opacity-50 transition-colors"
            >
              {submitting
                ? 'Saving Order...'
                : `Confirm Cash on Delivery Order (${formatPKR(cartGrandTotalPkr)})`}
            </button>
          </form>

          {/* Complete Order Summary */}
          <aside className="lg:col-span-5 bg-[#F3F1EC] border border-[#E5E2DC] p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-serif text-xl font-semibold text-[#111111] pb-3 border-b border-[#E5E2DC]">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.cartKey} className="flex gap-3">
                  <div className="w-16 h-20 bg-white border border-[#E5E2DC] shrink-0 overflow-hidden">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#111111] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#52525B]">
                      Size {item.selectedSize} · {item.selectedColor.name} · Qty{' '}
                      {item.quantity}
                    </p>
                    <p className="mt-1 font-mono text-xs font-medium text-[#111111] tabular-nums">
                      {formatPKR(item.pricePkr * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E5E2DC] space-y-2 text-xs">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#111111]">
                  {formatPKR(cartSubtotalPkr)}
                </span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>Delivery Charges</span>
                <span className="font-mono tabular-nums text-[#111111]">
                  {cartDeliveryPkr === 0 ? 'FREE' : formatPKR(cartDeliveryPkr)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#D4D0C8] flex justify-between text-base font-semibold text-[#111111]">
                <span>Grand Total (PKR)</span>
                <span className="font-mono tabular-nums">
                  {formatPKR(cartGrandTotalPkr)}
                </span>
              </div>
            </div>

            <div className="p-3 bg-white border border-[#E5E2DC] flex items-start gap-2 text-[11px] text-[#52525B]">
              <AlertCircle className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
              <span>
                Stock quantities are validated before submission. No advance card payment is collected.
              </span>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
