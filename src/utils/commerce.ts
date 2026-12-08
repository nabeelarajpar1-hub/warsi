import { CartItem, CustomerOrderInput, Product, ProductColorOption, ProductSize } from '../types';

export const WHATSAPP_NUMBER_E164 = '923413320738';
export const WHATSAPP_DISPLAY = '03413320738';

export const ALL_SIZES: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const STANDARD_COLORS: ProductColorOption[] = [
  { name: 'Black', hex: '#141414' },
  { name: 'White', hex: '#F7F7F5' },
  { name: 'Blue', hex: '#2B5B84' },
  { name: 'Navy', hex: '#1C2841' },
  { name: 'Grey', hex: '#71717A' },
  { name: 'Beige', hex: '#D6C7B2' },
  { name: 'Brown', hex: '#6F4E37' },
  { name: 'Charcoal', hex: '#27272A' },
  { name: 'Olive', hex: '#4B533B' },
];

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
  'Bahawalpur',
  'Sukkur',
  'Other City',
];

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(message)}`;
}

export function buildProductEnquiryMessage(
  product: Product,
  selectedSize?: ProductSize,
  selectedColor?: ProductColorOption
): string {
  const parts = [
    `Assalam-o-Alaikum WARSI GARMENTS,`,
    `I would like assistance with this product:`,
    `• Product: ${product.name} (${product.sku})`,
    `• Category: ${product.category} / ${product.subcategory}`,
    `• Price: ${formatPKR(product.pricePkr)}`,
  ];
  if (selectedSize) parts.push(`• Preferred Size: ${selectedSize}`);
  if (selectedColor) parts.push(`• Preferred Colour: ${selectedColor.name}`);
  parts.push(`• Current Store Stock Listed: ${product.stock > 0 ? `${product.stock} available` : 'Out of Stock'}`);
  parts.push(`Please let me know availability and fit guidance.`);
  return parts.join('\n');
}

export function buildCodWhatsAppOrderMessage(params: {
  orderId: string;
  customer: CustomerOrderInput;
  items: CartItem[];
  subtotalPkr: number;
  deliveryChargePkr: number;
  grandTotalPkr: number;
}): string {
  const itemLines = params.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} — Size: ${item.selectedSize}, Colour: ${item.selectedColor.name}, Qty: ${item.quantity} (${formatPKR(item.pricePkr * item.quantity)})`
  );

  return [
    `WARSI GARMENTS — Cash on Delivery Order`,
    `Reference: ${params.orderId}`,
    ``,
    `ITEMS:`,
    ...itemLines,
    ``,
    `SUMMARY:`,
    `• Subtotal: ${formatPKR(params.subtotalPkr)}`,
    `• Delivery: ${params.deliveryChargePkr === 0 ? 'FREE' : formatPKR(params.deliveryChargePkr)}`,
    `• Grand Total (COD): ${formatPKR(params.grandTotalPkr)}`,
    ``,
    `CUSTOMER DETAILS:`,
    `• Name: ${params.customer.fullName}`,
    `• Mobile: ${params.customer.mobile}`,
    `• WhatsApp: ${params.customer.whatsapp}`,
    params.customer.email ? `• Email: ${params.customer.email}` : null,
    `• City: ${params.customer.city}`,
    `• Area: ${params.customer.area}`,
    `• Address: ${params.customer.address}`,
    params.customer.postalCode ? `• Postal Code: ${params.customer.postalCode}` : null,
    params.customer.instructions ? `• Note: ${params.customer.instructions}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function isValidPakistanPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+92|0)?3\d{9}$/.test(cleaned);
}

export interface SizeRecommendationInput {
  garmentType: 'Jeans' | 'Shirts';
  primaryMeasureInches: number; // Waist for jeans, Chest for shirts
  secondaryMeasureInches?: number; // Hip for jeans, Shoulder for shirts
  heightCm: number;
  fitPreference: 'Fitted' | 'Regular' | 'Relaxed';
}

export interface SizeRecommendationResult {
  recommendedSize: ProductSize;
  alternativeSize: ProductSize | null;
  summary: string;
  measurementsNote: string;
}

export function recommendGarmentSize(input: SizeRecommendationInput): SizeRecommendationResult {
  const { garmentType, primaryMeasureInches, secondaryMeasureInches, heightCm, fitPreference } = input;

  if (garmentType === 'Jeans') {
    const effectiveWaist =
      fitPreference === 'Relaxed'
        ? primaryMeasureInches + 1
        : fitPreference === 'Fitted'
          ? primaryMeasureInches - 0.5
          : primaryMeasureInches;

    let idx = 2; // M default
    if (effectiveWaist <= 27.5) idx = 0; // XS (26-27)
    else if (effectiveWaist <= 29.5) idx = 1; // S (28-29)
    else if (effectiveWaist <= 31.5) idx = 2; // M (30-31)
    else if (effectiveWaist <= 33.5) idx = 3; // L (32-33)
    else if (effectiveWaist <= 35.5) idx = 4; // XL (34-35)
    else idx = 5; // XXL (36-38)

    if (secondaryMeasureInches && secondaryMeasureInches >= 43 && idx < 4) {
      idx = Math.min(5, idx + 1);
    }

    const size = ALL_SIZES[idx];
    const alt = idx < 5 && fitPreference === 'Regular' ? ALL_SIZES[idx + 1] : null;
    const inseamNote =
      heightCm >= 180
        ? 'At your height, Straight Fit or Wide Leg will give full ankle break.'
        : heightCm <= 165
          ? 'Mom Fit or Slim Fit offers a clean cropped-to-ankle drape without excessive stacking.'
          : 'Standard 31–32" inseam aligns naturally at the shoe line.';

    return {
      recommendedSize: size,
      alternativeSize: alt,
      summary: `Based on a ${primaryMeasureInches}" waist${secondaryMeasureInches ? ` and ${secondaryMeasureInches}" hip` : ''} with a ${fitPreference.toLowerCase()} silhouette preference, we recommend size ${size}.`,
      measurementsNote: inseamNote,
    };
  }

  // Shirts
  const effectiveChest =
    fitPreference === 'Relaxed'
      ? primaryMeasureInches + 1.5
      : fitPreference === 'Fitted'
        ? primaryMeasureInches - 0.5
        : primaryMeasureInches;

  let idx = 2;
  if (effectiveChest <= 35.5) idx = 0; // XS
  else if (effectiveChest <= 37.5) idx = 1; // S
  else if (effectiveChest <= 39.5) idx = 2; // M
  else if (effectiveChest <= 41.5) idx = 3; // L
  else if (effectiveChest <= 43.5) idx = 4; // XL
  else idx = 5; // XXL

  if (secondaryMeasureInches && secondaryMeasureInches >= 19.5 && idx < 4) {
    idx = Math.min(5, idx + 1);
  }

  const size = ALL_SIZES[idx];
  const alt = idx > 0 && fitPreference === 'Fitted' ? ALL_SIZES[idx - 1] : null;
  const drapeNote =
    heightCm >= 182
      ? 'Formal and Casual Shirts feature slightly extended tail lengths suited for taller frames.'
      : 'Oversized Shirts already carry a 2" dropped shoulder; take your true size unless you prefer extra volume.';

  return {
    recommendedSize: size,
    alternativeSize: alt,
    summary: `For a ${primaryMeasureInches}" chest${secondaryMeasureInches ? ` and ${secondaryMeasureInches}" shoulder` : ''} (${fitPreference.toLowerCase()} drape), size ${size} is your best match.`,
    measurementsNote: drapeNote,
  };
}
