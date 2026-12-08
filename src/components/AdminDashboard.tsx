import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Database,
  Download,
  Edit3,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  GenderAudience,
  OrderStatus,
  Product,
  ProductColorOption,
  ProductSize,
} from '../types';
import { ALL_SIZES, formatPKR, STANDARD_COLORS } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';
import {
  HERO_BANNER_IMAGE,
  PROMO_BANNER_IMAGE,
} from '../data/demoCatalog';

interface AdminDashboardProps {
  onBackToStore: () => void;
}

type AdminTab = 'products' | 'orders' | 'settings';

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Pending WhatsApp Verification',
  'Confirmed',
  'Packed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

const BUILTIN_GALLERY_IMAGES = [
  {
    label: "Men's Blue Straight Jeans",
    url: '/src/assets/images/mens_jeans_light_blue_1796641951600.jpg',
  },
  {
    label: "Men's Black Slim Jeans",
    url: '/src/assets/images/mens_jeans_black_slim_1796641951927.jpg',
  },
  {
    label: "Men's Brown Straight Jeans",
    url: '/src/assets/images/mens_jeans_brown_straight_1796728908661.jpg',
  },
  {
    label: "Men's Ice-Blue Baggy Jeans",
    url: '/src/assets/images/mens_jeans_ice_wash_1796728909353.jpg',
  },
  {
    label: 'Baggy Fit Black Jeans',
    url: '/src/assets/images/baggy_fit_black_jeans_1796729445405.jpg',
  },
  {
    label: 'Baggy Fit Beige Jeans',
    url: '/src/assets/images/baggy_fit_beige_jeans_1796729445732.jpg',
  },
  {
    label: 'Wide Leg Navy Jeans',
    url: '/src/assets/images/wide_leg_navy_jeans_1796729447037.jpg',
  },
  {
    label: 'Wide Leg Grey Jeans',
    url: '/src/assets/images/wide_leg_grey_jeans_1796729445701.jpg',
  },
  {
    label: 'Mom Fit Vintage Blue Jeans',
    url: '/src/assets/images/mom_fit_vintage_blue_jeans_1796729446258.jpg',
  },
  {
    label: 'Mom Fit Taupe Brown Jeans',
    url: '/src/assets/images/mom_fit_taupe_brown_jeans_1796729447161.jpg',
  },
  {
    label: 'Indigo Selvedge Jeans',
    url: '/src/assets/images/jeans_straight_indigo_1796641172446.jpg',
  },
  {
    label: 'Charcoal Baggy Denim',
    url: '/src/assets/images/jeans_baggy_charcoal_studio_1796642325585.jpg',
  },
  {
    label: "Men's White Poplin Shirt",
    url: '/src/assets/images/mens_shirt_white_poplin_1796728910011.jpg',
  },
  {
    label: "Men's Navy Oxford Shirt",
    url: '/src/assets/images/mens_shirt_navy_casual_1796641952795.jpg',
  },
  {
    label: 'Beige Oversized Shirt',
    url: '/src/assets/images/shirt_oversized_beige_1796641171824.jpg',
  },
  {
    label: 'Black Formal Shirt',
    url: '/src/assets/images/shirt_formal_black_1796641172619.jpg',
  },
  {
    label: 'Printed Resort Shirt',
    url: '/src/assets/images/mens_shirt_printed_studio_1796728909970.jpg',
  },
  {
    label: "Men's Black/Charcoal Tee",
    url: '/src/assets/images/mens_tshirt_charcoal_white_1796641952288.jpg',
  },
  {
    label: "Men's White Crew Tee",
    url: '/src/assets/images/mens_tshirt_white_crew_1796728910193.jpg',
  },
  {
    label: "Men's Beige Oversized Tee",
    url: '/src/assets/images/mens_tshirt_beige_oversized_1796728911209.jpg',
  },
  {
    label: 'Beige & Olive Chinos',
    url: '/src/assets/images/mens_chinos_beige_olive_1796641951592.jpg',
  },
  {
    label: 'Charcoal Tailored Trousers',
    url: '/src/assets/images/mens_trousers_charcoal_tailored_1796641953621.jpg',
  },
  {
    label: 'Collection Folded Stack',
    url: PROMO_BANNER_IMAGE,
  },
  {
    label: 'Showroom Hero',
    url: HERO_BANNER_IMAGE,
  },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard({ onBackToStore }: AdminDashboardProps) {
  const {
    catalogSource,
    authReady,
    adminUser,
    isAdminAuthorized,
    checkingAdminRole,
    products,
    categories,
    orders,
    ordersLoading,
    deliverySettings,
    loginAdminWithEmail,
    logoutAdmin,
    recheckAdminAuthorization,
    refreshOrders,
    seedStarterCatalogToFirestore,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    updateDeliverySettings,
    addSubcategory,
    removeSubcategory,
    addCategoryGroup,
    pushToast,
  } = useStore();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [stockFilter, setStockFilter] = useState<'all' | 'low'>('all');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Product Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(categories[0]?.label || 'Jeans');
  const [subcategory, setSubcategory] = useState(
    categories[0]?.subcategories[0] || 'Straight Fit'
  );
  const [gender, setGender] = useState<GenderAudience>('Men');
  const [pricePkr, setPricePkr] = useState('4500');
  const [stock, setStock] = useState('15');
  const [imageUrl, setImageUrl] = useState(BUILTIN_GALLERY_IMAGES[0].url);
  const [galleryImages, setGalleryImages] = useState<string[]>([
    BUILTIN_GALLERY_IMAGES[0].url,
  ]);
  const [colorImagesMap, setColorImagesMap] = useState<Record<string, string>>({});
  const [description, setDescription] = useState('');
  const [fabricDetails, setFabricDetails] = useState('');
  const [fitNotes, setFitNotes] = useState('');
  const [sizes, setSizes] = useState<ProductSize[]>(['XS', 'S', 'M', 'L', 'XL', 'XXL']);
  const [colors, setColors] = useState<ProductColorOption[]>([
    STANDARD_COLORS[0],
    STANDARD_COLORS[2],
  ]);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#3F3F46');
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);

  // Delivery & Category Settings State
  const [flatRate, setFlatRate] = useState(String(deliverySettings.flatRatePkr));
  const [freeThreshold, setFreeThreshold] = useState(
    String(deliverySettings.freeShippingThresholdPkr)
  );
  const [estimatedDays, setEstimatedDays] = useState(deliverySettings.estimatedDays);
  const [newSubcategoryByCat, setNewSubcategoryByCat] = useState<
    Record<string, string>
  >({});
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [newCategorySub, setNewCategorySub] = useState('');

  const activeCategoryObj = categories.find(
    (c) => c.label.toLowerCase() === category.toLowerCase()
  );

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Enter your Firebase Admin email and password.');
      return;
    }
    setLoginError(null);
    setLoginLoading(true);
    const res = await loginAdminWithEmail(loginEmail, loginPassword);
    setLoginLoading(false);
    if (!res.ok) {
      setLoginError(res.error || 'Sign-in failed.');
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setName('');
    setSku('');
    setCategory(categories[0]?.label || 'Jeans');
    setSubcategory(categories[0]?.subcategories[0] || 'Straight Fit');
    setGender('Men');
    setPricePkr('4500');
    setStock('15');
    setImageUrl(BUILTIN_GALLERY_IMAGES[0].url);
    setGalleryImages([BUILTIN_GALLERY_IMAGES[0].url]);
    setColorImagesMap({});
    setDescription('');
    setFabricDetails('');
    setFitNotes('');
    setSizes(['XS', 'S', 'M', 'L', 'XL', 'XXL']);
    setColors([STANDARD_COLORS[0], STANDARD_COLORS[2]]);
    setIsNewArrival(true);
    setIsBestSeller(false);
  };

  const handleLoadForEdit = (prod: Product) => {
    setEditingProductId(prod.id);
    setName(prod.name);
    setSku(prod.sku);
    setCategory(prod.category);
    setSubcategory(prod.subcategory);
    setGender(prod.gender);
    setPricePkr(String(prod.pricePkr));
    setStock(String(prod.stock));
    setImageUrl(prod.images[0] || '');
    setGalleryImages(
      prod.images.length > 0 ? prod.images : [BUILTIN_GALLERY_IMAGES[0].url]
    );
    setColorImagesMap(prod.colorImages || {});
    setDescription(prod.description);
    setFabricDetails(prod.fabricDetails);
    setFitNotes(prod.fitNotes);
    setSizes(prod.sizes);
    setColors(prod.colors);
    setIsNewArrival(prod.isNewArrival);
    setIsBestSeller(prod.isBestSeller);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addImageToGallery = (url: string) => {
    const clean = url.trim();
    if (!clean) return;
    setImageUrl(clean);
    setGalleryImages((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
  };

  const removeImageFromGallery = (urlToRemove: string) => {
    setGalleryImages((prev) => {
      const next = prev.filter((u) => u !== urlToRemove);
      if (imageUrl === urlToRemove) {
        setImageUrl(next[0] || '');
      }
      return next;
    });
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      const compressedList = await Promise.all(
        files.map((f) => compressImageToDataUrl(f))
      );
      setImageUrl(compressedList[0]);
      setGalleryImages((prev) => {
        const merged = [...prev];
        for (const item of compressedList) {
          if (!merged.includes(item)) merged.push(item);
        }
        return merged;
      });
      pushToast(
        'success',
        `Loaded ${compressedList.length} image(s) ready for Firestore.`
      );
    } catch {
      pushToast('error', 'Could not process image file. Try a JPEG/PNG or paste URL.');
    }
    e.target.value = '';
  };

  const handleColorSpecificUpload = async (
    colorName: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setColorImagesMap((prev) => ({ ...prev, [colorName]: compressed }));
      setGalleryImages((prev) =>
        prev.includes(compressed) ? prev : [...prev, compressed]
      );
      pushToast('success', `Assigned uploaded image to ${colorName}.`);
    } catch {
      pushToast('error', 'Could not process image file.');
    }
    e.target.value = '';
  };

  const toggleSize = (size: ProductSize) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleStandardColor = (color: ProductColorOption) => {
    setColors((prev) =>
      prev.some((c) => c.name === color.name)
        ? prev.filter((c) => c.name !== color.name)
        : [...prev, color]
    );
  };

  const handleAddCustomColor = () => {
    const trimmed = customColorName.trim();
    if (!trimmed) return;
    if (colors.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      pushToast('error', `Colour "${trimmed}" is already selected.`);
      return;
    }
    setColors((prev) => [...prev, { name: trimmed, hex: customColorHex }]);
    setCustomColorName('');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(pricePkr);
    const parsedStock = Number(stock);

    if (!name.trim()) {
      pushToast('error', 'Product name is required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      pushToast('error', 'Enter a valid PKR price.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      pushToast('error', 'Enter a valid stock quantity (0 or more).');
      return;
    }
    if (sizes.length === 0) {
      pushToast('error', 'Select at least one available size.');
      return;
    }
    if (colors.length === 0) {
      pushToast('error', 'Select at least one available colour.');
      return;
    }

    const combinedImages = Array.from(
      new Set(
        [
          ...(imageUrl.trim() ? [imageUrl.trim()] : []),
          ...galleryImages.filter((u) => u.trim()),
        ].filter(Boolean)
      )
    );
    const finalImages =
      combinedImages.length > 0 ? combinedImages : [BUILTIN_GALLERY_IMAGES[0].url];

    const finalColorImages: Record<string, string> = {};
    for (const c of colors) {
      const mapped = colorImagesMap[c.name];
      if (mapped && mapped.trim()) {
        finalColorImages[c.name] = mapped.trim();
        if (!finalImages.includes(mapped.trim())) {
          finalImages.push(mapped.trim());
        }
      }
    }

    const payload: Omit<Product, 'id'> = {
      sku: sku.trim() || `WG-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      category,
      subcategory,
      gender,
      pricePkr: Math.round(parsedPrice),
      stock: Math.round(parsedStock),
      images: finalImages,
      ...(Object.keys(finalColorImages).length > 0
        ? { colorImages: finalColorImages }
        : {}),
      description:
        description.trim() ||
        `${name.trim()} tailored by WARSI GARMENTS in Karachi, Pakistan.`,
      fabricDetails: fabricDetails.trim() || '100% Cotton Tailored Weave',
      fitNotes: fitNotes.trim() || 'True to WARSI GARMENTS standard size chart.',
      sizes,
      colors,
      isNewArrival,
      isBestSeller,
    };

    setSavingProduct(true);
    const ok = editingProductId
      ? await updateProduct({ ...payload, id: editingProductId })
      : await addProduct(payload);
    setSavingProduct(false);
    if (ok) resetProductForm();
  };

  const handleSaveDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    const rate = Number(flatRate);
    const threshold = Number(freeThreshold);
    if (
      !Number.isFinite(rate) ||
      rate < 0 ||
      !Number.isFinite(threshold) ||
      threshold < 0
    ) {
      pushToast('error', 'Please enter valid non-negative PKR delivery amounts.');
      return;
    }
    await updateDeliverySettings({
      flatRatePkr: Math.round(rate),
      freeShippingThresholdPkr: Math.round(threshold),
      estimatedDays: estimatedDays.trim() || '2–4 Working Days Nationwide (Pakistan)',
    });
  };

  // Loading auth state
  if (!authReady) {
    return (
      <section className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-[#52525B]">
        Verifying Firebase Authentication session...
      </section>
    );
  }

  // Not signed in -> Firebase Email/Password Login
  if (!adminUser) {
    return (
      <section className="max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#52525B] hover:text-[#111111] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Storefront</span>
        </button>

        <form
          onSubmit={handleLoginSubmit}
          className="bg-white border border-[#E5E2DC] p-6 sm:p-10 space-y-5"
        >
          <div>
            <p className="text-xs tracking-widest uppercase text-[#52525B]">
              Firebase Authentication · warsi-27c13
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
              Admin Sign In
            </h1>
            <p className="mt-1 text-xs text-[#52525B]">
              Sign in with the Email &amp; Password admin account created in your Firebase Console.
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 bg-[#FEF2F2] border border-[#991B1B]/40 text-xs text-[#7F1D1D]">
              {loginError}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="admin@warsigarments.pk"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4D0C8] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            className="w-full py-3.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#27272A] disabled:opacity-50"
          >
            {loginLoading ? 'Signing In...' : 'Sign In to Admin Console'}
          </button>
        </form>
      </section>
    );
  }

  // Signed in via Firebase Auth, but UID not yet added to Firestore `admins/{uid}`
  if (!isAdminAuthorized) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white border border-[#E5E2DC] p-6 sm:p-10 space-y-5">
          <div className="flex items-start gap-3 p-4 bg-[#FEF3C7] border border-[#F59E0B]/40">
            <AlertTriangle className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />
            <div className="text-xs text-[#78350F] leading-relaxed">
              <p className="font-semibold">
                Signed in as {adminUser.email}, awaiting Admin Role in Firestore
              </p>
              <p className="mt-1">
                To authorize this account for store edits &amp; viewing customer orders, add a document in your Firestore Database inside collection{' '}
                <code className="font-mono font-semibold">admins</code> using your exact User UID below as the Document ID.
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#FAF9F6] border border-[#E5E2DC] space-y-2">
            <p className="text-xs font-medium text-[#52525B]">Your Firebase User UID:</p>
            <div className="flex items-center justify-between gap-3">
              <code className="font-mono text-xs sm:text-sm text-[#111111] break-all">
                {adminUser.uid}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(adminUser.uid);
                  setCopiedUid(true);
                  window.setTimeout(() => setCopiedUid(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4D0C8] bg-white text-xs shrink-0 hover:border-[#111111]"
              >
                {copiedUid ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUid ? 'Copied' : 'Copy UID'}</span>
              </button>
            </div>
          </div>

          <div className="text-xs text-[#3F3F46] space-y-1.5">
            <p className="font-semibold text-[#111111]">Quick Setup in Firebase Console:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Open Firestore Database → Start Collection → Collection ID: <code className="font-mono">admins</code></li>
              <li>Document ID: paste <code className="font-mono">{adminUser.uid}</code></li>
              <li>Add field <code className="font-mono">role</code> = <code className="font-mono">&quot;admin&quot;</code> and click Save.</li>
            </ol>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={checkingAdminRole}
              onClick={recheckAdminAuthorization}
              className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#27272A]"
            >
              {checkingAdminRole ? 'Checking...' : 'Verify Admin Access'}
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="px-5 py-2.5 border border-[#D4D0C8] bg-white text-xs font-medium text-[#111111]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#52525B] font-medium">
            Firebase Connected ({adminUser.email}) · Karachi, Pakistan
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#111111]">
            WARSI GARMENTS Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={seeding}
            onClick={async () => {
              setSeeding(true);
              await seedStarterCatalogToFirestore();
              setSeeding(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-xs font-medium hover:bg-[#27272A] disabled:opacity-50"
          >
            <Database className="w-3.5 h-3.5" />
            <span>
              {seeding
                ? 'Syncing...'
                : catalogSource === 'starter-preview'
                  ? 'Seed Starter Catalog to Firestore'
                  : 'Sync Latest Studio Catalog'}
            </span>
          </button>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-4 py-2 border border-[#D4D0C8] bg-white text-xs font-medium text-[#111111] hover:border-[#111111]"
          >
            View Storefront
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-xs font-medium hover:bg-[#27272A]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* 4-Column Business KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E2DC] p-5">
          <p className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Total Products
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111111]">
            {products.length}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2DC] p-5">
          <p className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Low Stock (≤ 5)
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111111]">
            {products.filter((p) => p.stock <= 5).length}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2DC] p-5">
          <p className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Total Orders
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111111]">
            {orders.length}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2DC] p-5">
          <p className="text-[11px] uppercase tracking-wider text-[#52525B]">
            Total Order Value (COD)
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111111]">
            {formatPKR(
              orders
                .filter((o) => o.status !== 'Cancelled')
                .reduce((sum, o) => sum + o.grandTotalPkr, 0)
            )}
          </p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border ${
            activeTab === 'products'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#3F3F46] border-[#E5E2DC]'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Products &amp; Inventory ({products.length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('orders');
            refreshOrders();
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border ${
            activeTab === 'orders'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#3F3F46] border-[#E5E2DC]'
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>Customer Orders ({orders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border ${
            activeTab === 'settings'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#3F3F46] border-[#E5E2DC]'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Categories &amp; Delivery Charges</span>
        </button>
      </div>

      {/* Tab 1: Products CRUD */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add / Edit Product Form */}
          <form
            onSubmit={handleSaveProduct}
            className="lg:col-span-5 bg-white border border-[#E5E2DC] p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E2DC]">
              <h2 className="font-serif text-xl font-semibold text-[#111111]">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs underline text-[#52525B] hover:text-[#111111]"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Raw Indigo Wide Leg Jeans"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4D0C8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">SKU</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="WG-DNM-109"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as GenderAudience)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4D0C8]"
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Unisex">Unisex</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => {
                    const nextCat = e.target.value;
                    setCategory(nextCat);
                    const found = categories.find((c) => c.label === nextCat);
                    if (found && found.subcategories[0]) {
                      setSubcategory(found.subcategories[0]);
                    }
                  }}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4D0C8]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.label}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Subcategory</label>
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4D0C8]"
                >
                  {(activeCategoryObj?.subcategories || [subcategory]).map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Price (PKR) *</label>
                <input
                  type="number"
                  min={100}
                  required
                  value={pricePkr}
                  onChange={(e) => setPricePkr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Stock Quantity *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8]"
                />
              </div>
            </div>

            {/* Multi-Image Gallery Upload & Preset Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium">
                  Product Gallery Images ({galleryImages.length})
                </label>
                <span className="text-[11px] text-[#52525B]">
                  Upload multiple or click presets
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Paste image URL"
                  className="flex-1 px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D4D0C8]"
                />
                <button
                  type="button"
                  onClick={() => addImageToGallery(imageUrl)}
                  className="px-3 py-2 border border-[#111111] bg-white text-xs font-medium hover:bg-[#F3F1EC] whitespace-nowrap"
                >
                  + Add
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F3F1EC] border border-[#D4D0C8] text-xs font-medium cursor-pointer hover:border-[#111111] whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {galleryImages.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {galleryImages.map((img, idx) => (
                    <div
                      key={`${img.slice(0, 32)}-${idx}`}
                      className="relative w-14 h-18 border border-[#E5E2DC] bg-[#F3F1EC] overflow-hidden group"
                    >
                      <ResilientImage
                        src={img}
                        alt={`Gallery ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImageFromGallery(img)}
                        aria-label={`Remove gallery image ${idx + 1}`}
                        className="absolute top-0.5 right-0.5 w-5 h-5 bg-[#111111]/85 text-white text-[11px] leading-none flex items-center justify-center opacity-85 hover:opacity-100"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {BUILTIN_GALLERY_IMAGES.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => addImageToGallery(preset.url)}
                    className="px-2 py-1 text-[11px] bg-[#FAF9F6] border border-[#E5E2DC] hover:border-[#111111]"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <label className="block text-xs font-medium mb-1.5">Available Sizes</label>
              <div className="grid grid-cols-6 gap-1.5">
                {ALL_SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`py-1.5 text-xs font-mono border ${
                      sizes.includes(s)
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-[#FAF9F6] text-[#3F3F46] border-[#E5E2DC]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Colours & Per-Colour Image Assignment */}
            <div className="space-y-2">
              <label className="block text-xs font-medium">Available Colours</label>
              <div className="flex flex-wrap gap-1.5">
                {STANDARD_COLORS.map((col) => {
                  const active = colors.some((c) => c.name === col.name);
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => toggleStandardColor(col)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border ${
                        active
                          ? 'border-[#111111] bg-[#F3F1EC] font-medium'
                          : 'border-[#E5E2DC] bg-white text-[#52525B]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 items-center pt-1">
                <input
                  type="text"
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  placeholder="Custom colour name"
                  className="flex-1 px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#D4D0C8]"
                />
                <input
                  type="color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  aria-label="Custom colour hex"
                  className="w-9 h-8 border border-[#D4D0C8] bg-white p-0.5"
                />
                <button
                  type="button"
                  onClick={handleAddCustomColor}
                  className="px-3 py-1.5 border border-[#111111] text-xs font-medium"
                >
                  Add
                </button>
              </div>

              {colors.length > 0 && (
                <div className="pt-2 space-y-2 border-t border-[#F0EDE6]">
                  <p className="text-[11px] font-medium text-[#52525B]">
                    Assign Specific Image per Colour (Optional)
                  </p>
                  {colors.map((col) => (
                    <div
                      key={col.name}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span className="w-16 truncate font-medium text-[#111111]">
                        {col.name}
                      </span>
                      <select
                        aria-label={`Image for ${col.name}`}
                        value={colorImagesMap[col.name] || ''}
                        onChange={(e) =>
                          setColorImagesMap((prev) => ({
                            ...prev,
                            [col.name]: e.target.value,
                          }))
                        }
                        className="flex-1 px-2 py-1 text-[11px] bg-[#FAF9F6] border border-[#D4D0C8]"
                      >
                        <option value="">Default Main Image</option>
                        {galleryImages.map((img, i) => (
                          <option key={`${col.name}-gal-${i}`} value={img}>
                            Gallery Image #{i + 1}
                          </option>
                        ))}
                        {BUILTIN_GALLERY_IMAGES.map((preset) => (
                          <option key={`${col.name}-${preset.label}`} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                      <label className="px-2 py-1 bg-[#F3F1EC] border border-[#D4D0C8] text-[11px] cursor-pointer hover:border-[#111111] whitespace-nowrap">
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleColorSpecificUpload(col.name, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Fabric weight, cut, and styling details..."
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D4D0C8]"
              />
            </div>

            <div className="flex items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                />
                <span>New Arrival</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                />
                <span>Best Seller</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingProduct}
              className="w-full py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#27272A] disabled:opacity-50"
            >
              {savingProduct
                ? 'Saving to Firestore...'
                : editingProductId
                  ? 'Save Product Changes'
                  : 'Add Product to Firestore'}
            </button>
          </form>

          {/* Catalog Table */}
          <div className="lg:col-span-7 bg-white border border-[#E5E2DC]">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E5E2DC] bg-[#FAF9F6]">
              <p className="text-xs font-medium text-[#111111]">
                Inventory List ({products.filter((p) => (stockFilter === 'low' ? p.stock <= 5 : true)).length})
              </p>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setStockFilter('all')}
                  className={`px-3 py-1 border ${
                    stockFilter === 'all'
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#3F3F46] border-[#D4D0C8]'
                  }`}
                >
                  All Products
                </button>
                <button
                  type="button"
                  onClick={() => setStockFilter('low')}
                  className={`px-3 py-1 border ${
                    stockFilter === 'low'
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#3F3F46] border-[#D4D0C8]'
                  }`}
                >
                  Low Stock ({products.filter((p) => p.stock <= 5).length})
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E2DC] bg-[#F3F1EC]">
                    <th className="py-3 px-4 font-semibold">Product</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Price</th>
                    <th className="py-3 px-4 font-semibold">Stock</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products
                    .filter((p) => (stockFilter === 'low' ? p.stock <= 5 : true))
                    .map((prod) => (
                      <tr
                        key={prod.id}
                        className="border-b border-[#F0EDE6] last:border-0 hover:bg-[#FAF9F6]"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-12 bg-[#F3F1EC] border border-[#E5E2DC] shrink-0 overflow-hidden">
                              <ResilientImage
                                src={prod.images[0]}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-[#111111]">{prod.name}</p>
                              <p className="font-mono text-[11px] text-[#71717A]">
                                {prod.sku} · {prod.sizes.join('/')}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#3F3F46]">
                          {prod.category} · {prod.subcategory}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-[#111111]">
                          {formatPKR(prod.pricePkr)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProduct({
                                    ...prod,
                                    stock: Math.max(0, prod.stock - 1),
                                  })
                                }
                                aria-label={`Decrease stock for ${prod.name}`}
                                className="w-6 h-6 border border-[#D4D0C8] bg-white hover:bg-[#F3F1EC]"
                              >
                                -
                              </button>
                              <span className="w-7 text-center">{prod.stock}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateProduct({ ...prod, stock: prod.stock + 1 })
                                }
                                aria-label={`Increase stock for ${prod.name}`}
                                className="w-6 h-6 border border-[#D4D0C8] bg-white hover:bg-[#F3F1EC]"
                              >
                                +
                              </button>
                            </div>
                            {prod.stock <= 0 ? (
                              <p className="text-[11px] font-medium text-[#991B1B]">
                                Out of Stock
                              </p>
                            ) : prod.stock <= 5 ? (
                              <p className="text-[11px] font-medium text-[#92400E]">
                                Low Stock
                              </p>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleLoadForEdit(prod)}
                              aria-label={`Edit ${prod.name}`}
                              className="p-1.5 border border-[#E5E2DC] hover:border-[#111111]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteId === prod.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(prod.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 bg-[#991B1B] text-white text-[11px]"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(prod.id)}
                                aria-label={`Delete ${prod.name}`}
                                className="p-1.5 border border-[#E5E2DC] text-[#991B1B] hover:border-[#991B1B]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Customer Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={orders.length === 0}
              onClick={() => {
                const escapeCsv = (val: string | number) =>
                  `"${String(val).replace(/"/g, '""')}"`;
                const header = [
                  'Order ID',
                  'Date',
                  'Status',
                  'Customer Name',
                  'Mobile',
                  'WhatsApp',
                  'City',
                  'Area',
                  'Address',
                  'Items',
                  'Grand Total (PKR)',
                ];
                const rows = orders.map((ord) => [
                  ord.id,
                  new Date(ord.createdAt).toISOString(),
                  ord.status,
                  ord.customer.fullName,
                  ord.customer.mobile,
                  ord.customer.whatsapp,
                  ord.customer.city,
                  ord.customer.area,
                  ord.customer.address,
                  ord.items
                    .map(
                      (i) =>
                        `${i.name} (${i.selectedSize}/${i.selectedColor.name}) x${i.quantity}`
                    )
                    .join('; '),
                  ord.grandTotalPkr,
                ]);
                const csvContent = [
                  header.map(escapeCsv).join(','),
                  ...rows.map((r) => r.map(escapeCsv).join(',')),
                ].join('\n');
                const blob = new Blob([csvContent], {
                  type: 'text/csv;charset=utf-8;',
                });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `warsi-garments-orders-${new Date()
                  .toISOString()
                  .slice(0, 10)}.csv`;
                link.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#111111] bg-white text-xs font-medium text-[#111111] hover:bg-[#F3F1EC] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Orders CSV</span>
            </button>
            <button
              type="button"
              disabled={ordersLoading}
              onClick={refreshOrders}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D4D0C8] bg-white text-xs font-medium hover:border-[#111111]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{ordersLoading ? 'Refreshing...' : 'Refresh Orders'}</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-[#E5E2DC] p-12 text-center">
              <p className="font-serif text-xl text-[#111111]">
                No Customer Orders in Firestore Yet
              </p>
              <p className="mt-2 text-xs text-[#52525B]">
                Orders submitted through Cash on Delivery checkout will appear here automatically.
              </p>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white border border-[#E5E2DC] p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E2DC]">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#111111]">
                      {ord.id}
                    </p>
                    <p className="text-xs text-[#52525B]">
                      {new Date(ord.createdAt).toLocaleString()} · Cash on Delivery
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-xs font-medium text-[#52525B]">
                      Status:
                    </label>
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        updateOrderStatus(ord.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#D4D0C8]"
                    >
                      {ORDER_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-[#111111]">Customer Information</p>
                    <p className="mt-1 text-[#3F3F46]">{ord.customer.fullName}</p>
                    <p className="font-mono text-[#52525B]">
                      Mobile: {ord.customer.mobile} · WhatsApp: {ord.customer.whatsapp}
                    </p>
                    {ord.customer.email && (
                      <p className="text-[#52525B]">Email: {ord.customer.email}</p>
                    )}
                    <p className="mt-1 text-[#3F3F46]">
                      {ord.customer.address}, {ord.customer.area}, {ord.customer.city}
                      {ord.customer.postalCode ? ` (${ord.customer.postalCode})` : ''}
                    </p>
                    {ord.customer.instructions && (
                      <p className="mt-1 text-[#52525B]">
                        Note: {ord.customer.instructions}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="font-semibold text-[#111111]">Order Items</p>
                    <ul className="mt-1 space-y-1 text-[#3F3F46]">
                      {ord.items.map((item) => (
                        <li key={item.cartKey} className="flex justify-between">
                          <span>
                            {item.name} ({item.selectedSize}, {item.selectedColor.name}) ×{' '}
                            {item.quantity}
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatPKR(item.pricePkr * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 pt-2 border-t border-[#F0EDE6] flex justify-between font-semibold text-[#111111]">
                      <span>Grand Total (COD)</span>
                      <span className="font-mono tabular-nums">
                        {formatPKR(ord.grandTotalPkr)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Categories & Delivery Settings */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveDelivery}
            className="lg:col-span-5 bg-white border border-[#E5E2DC] p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#111111]">
              Delivery Charges (PKR)
            </h2>
            <div>
              <label className="block text-xs font-medium mb-1">
                Flat Nationwide Delivery Charge (Rs.)
              </label>
              <input
                type="number"
                min={0}
                value={flatRate}
                onChange={(e) => setFlatRate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Free Delivery Threshold (Rs., 0 to disable)
              </label>
              <input
                type="number"
                min={0}
                value={freeThreshold}
                onChange={(e) => setFreeThreshold(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F6] border border-[#D4D0C8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Estimated Delivery Window
              </label>
              <input
                type="text"
                value={estimatedDays}
                onChange={(e) => setEstimatedDays(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4D0C8]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#27272A]"
            >
              Update Delivery Settings
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E5E2DC] p-6 space-y-6">
            <h2 className="font-serif text-xl font-semibold text-[#111111]">
              Configurable Product Categories
            </h2>

            <div className="space-y-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 bg-[#FAF9F6] border border-[#E5E2DC] space-y-3"
                >
                  <p className="text-sm font-semibold text-[#111111]">
                    {cat.label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {cat.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E2DC] text-xs"
                      >
                        <span>{sub}</span>
                        <button
                          type="button"
                          onClick={() => removeSubcategory(cat.id, sub)}
                          aria-label={`Remove ${sub}`}
                          className="text-[#71717A] hover:text-[#991B1B]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSubcategoryByCat[cat.id] || ''}
                      onChange={(e) =>
                        setNewSubcategoryByCat((prev) => ({
                          ...prev,
                          [cat.id]: e.target.value,
                        }))
                      }
                      placeholder={`Add subcategory to ${cat.label}`}
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#D4D0C8]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addSubcategory(cat.id, newSubcategoryByCat[cat.id] || '');
                        setNewSubcategoryByCat((prev) => ({ ...prev, [cat.id]: '' }));
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#111111] text-white text-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E5E2DC] space-y-2">
              <p className="text-xs font-semibold text-[#111111]">
                Create New Category Group
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newCategoryLabel}
                  onChange={(e) => setNewCategoryLabel(e.target.value)}
                  placeholder="Category (e.g. Jackets)"
                  className="px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D4D0C8]"
                />
                <input
                  type="text"
                  value={newCategorySub}
                  onChange={(e) => setNewCategorySub(e.target.value)}
                  placeholder="First subcategory (e.g. Denim Jackets)"
                  className="px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D4D0C8]"
                />
                <button
                  type="button"
                  onClick={() => {
                    addCategoryGroup(newCategoryLabel, newCategorySub);
                    setNewCategoryLabel('');
                    setNewCategorySub('');
                  }}
                  className="px-4 py-2 bg-[#111111] text-white text-xs font-medium"
                >
                  Create Category
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
