export type GenderAudience = 'Men' | 'Women' | 'Unisex';

export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface CategoryGroup {
  id: string;
  label: string;
  subcategories: string[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string; // e.g., 'Jeans' | 'Shirts' | custom
  subcategory: string; // e.g., 'Straight Fit' | 'Oversized Shirts'
  gender: GenderAudience;
  pricePkr: number;
  description: string;
  fabricDetails: string;
  images: string[];
  colorImages?: Record<string, string>;
  sizes: ProductSize[];
  colors: ProductColorOption[];
  stock: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  fitNotes: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  category: string;
  subcategory: string;
  pricePkr: number;
  image: string;
  selectedSize: ProductSize;
  selectedColor: ProductColorOption;
  quantity: number;
}

export interface DeliverySettings {
  flatRatePkr: number;
  freeShippingThresholdPkr: number;
  estimatedDays: string;
}

export type OrderStatus =
  | 'Demo Preview (Not Sent to Live DB)'
  | 'Pending WhatsApp Verification'
  | 'Confirmed'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export interface CustomerOrderInput {
  fullName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  city: string;
  area: string;
  address: string;
  postalCode: string;
  instructions: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customer: CustomerOrderInput;
  items: CartItem[];
  subtotalPkr: number;
  deliveryChargePkr: number;
  grandTotalPkr: number;
  paymentMethod: 'Cash on Delivery';
  status: OrderStatus;
  isDemoRecord: boolean;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
