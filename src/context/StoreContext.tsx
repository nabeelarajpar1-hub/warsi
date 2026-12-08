import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CartItem,
  CategoryGroup,
  CustomerOrderInput,
  DeliverySettings,
  OrderRecord,
  OrderStatus,
  Product,
  ProductColorOption,
  ProductSize,
  ToastNotification,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_DELIVERY_SETTINGS,
  INITIAL_DEMO_PRODUCTS,
} from '../data/demoCatalog';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import { formatPKR } from '../utils/commerce';

const CART_STORAGE_KEY = 'warsi_cart_v1';

function safeReadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

function safeWriteCart(cart: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota errors
  }
}

function extractReadableError(error: unknown): string {
  if (error instanceof Error) {
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) return parsed.error;
    } catch {
      return error.message;
    }
    return error.message;
  }
  return 'An unexpected error occurred.';
}

interface StoreContextValue {
  catalogSource: 'loading' | 'firestore' | 'starter-preview';
  firestoreReachable: boolean;
  firestoreError: string | null;
  authReady: boolean;
  adminUser: User | null;
  isAdminAuthorized: boolean;
  checkingAdminRole: boolean;
  products: Product[];
  categories: CategoryGroup[];
  cart: CartItem[];
  deliverySettings: DeliverySettings;
  orders: OrderRecord[];
  ordersLoading: boolean;
  toasts: ToastNotification[];
  cartCount: number;
  cartSubtotalPkr: number;
  cartDeliveryPkr: number;
  cartGrandTotalPkr: number;
  pushToast: (type: ToastNotification['type'], message: string) => void;
  dismissToast: (id: string) => void;
  addToCart: (
    product: Product,
    selectedSize: ProductSize,
    selectedColor: ProductColorOption,
    quantity: number
  ) => boolean;
  updateCartItemQuantity: (cartKey: string, quantity: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  validateCartStock: () => { valid: boolean; issues: string[] };
  submitOrderToFirestore: (customer: CustomerOrderInput) => Promise<{
    ok: boolean;
    order?: OrderRecord;
    error?: string;
  }>;
  loginAdminWithEmail: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  recheckAdminAuthorization: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  seedStarterCatalogToFirestore: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<boolean>;
  updateProduct: (product: Product) => Promise<boolean>;
  deleteProduct: (productId: string) => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<boolean>;
  updateDeliverySettings: (settings: DeliverySettings) => Promise<boolean>;
  addSubcategory: (categoryId: string, subcategoryName: string) => Promise<void>;
  removeSubcategory: (categoryId: string, subcategoryName: string) => Promise<void>;
  addCategoryGroup: (label: string, initialSubcategory: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [catalogSource, setCatalogSource] = useState<
    'loading' | 'firestore' | 'starter-preview'
  >('loading');
  const [firestoreReachable, setFirestoreReachable] = useState<boolean>(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(false);
  const [checkingAdminRole, setCheckingAdminRole] = useState(false);

  const [products, setProducts] = useState<Product[]>(INITIAL_DEMO_PRODUCTS);
  const [categories, setCategories] = useState<CategoryGroup[]>(INITIAL_CATEGORIES);
  const [deliverySettings, setDeliverySettings] = useState<DeliverySettings>(
    INITIAL_DELIVERY_SETTINGS
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => safeReadCart());
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  useEffect(() => safeWriteCart(cart), [cart]);

  const pushToast = (type: ToastNotification['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshCatalog = async () => {
    setFirestoreError(null);
    try {
      const productsQuery = query(collection(db, 'products'), limit(100));
      const snap = await getDocs(productsQuery);

      if (snap.empty) {
        setProducts(INITIAL_DEMO_PRODUCTS);
        setCatalogSource('starter-preview');
      } else {
        const loaded: Product[] = snap.docs.map((d) => {
          const data = d.data() as Omit<Product, 'id'>;
          return {
            ...data,
            id: d.id,
          };
        });
        setProducts(loaded);
        setCatalogSource('firestore');
      }
    } catch (error) {
      const msg = extractReadableError(error);
      setFirestoreError(msg);
      setCatalogSource('starter-preview');
      try {
        handleFirestoreError(error, OperationType.LIST, 'products');
      } catch {
        // Logged structured FirestoreErrorInfo to console
      }
    }

    try {
      const settingsSnap = await getDoc(doc(db, 'settings', 'store'));
      if (settingsSnap.exists()) {
        const data = settingsSnap.data() as {
          categories?: CategoryGroup[];
          deliverySettings?: DeliverySettings;
        };
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
        if (data.deliverySettings) {
          setDeliverySettings(data.deliverySettings);
        }
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, 'settings/store');
      } catch {
        // Logged structured error
      }
    }
  };

  const verifyAdminDoc = async (user: User | null): Promise<boolean> => {
    if (!user) {
      setIsAdminAuthorized(false);
      return false;
    }
    setCheckingAdminRole(true);
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      const authorized = adminSnap.exists();
      setIsAdminAuthorized(authorized);
      return authorized;
    } catch (error) {
      setIsAdminAuthorized(false);
      try {
        handleFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
      } catch {
        // Logged
      }
      return false;
    } finally {
      setCheckingAdminRole(false);
    }
  };

  const refreshOrders = async () => {
    if (!auth.currentUser) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    try {
      const q = query(
        collection(db, 'orders'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const loaded: OrderRecord[] = snap.docs.map((d) => {
        const data = d.data() as {
          createdAt?: Timestamp | string;
          customer: CustomerOrderInput;
          items: CartItem[];
          subtotalPkr: number;
          deliveryChargePkr: number;
          grandTotalPkr: number;
          paymentMethod: 'Cash on Delivery';
          status: OrderStatus;
        };
        const isoDate =
          data.createdAt && typeof data.createdAt === 'object' && 'toDate' in data.createdAt
            ? data.createdAt.toDate().toISOString()
            : typeof data.createdAt === 'string'
              ? data.createdAt
              : new Date().toISOString();

        return {
          id: d.id,
          createdAt: isoDate,
          customer: data.customer,
          items: data.items || [],
          subtotalPkr: Number(data.subtotalPkr || 0),
          deliveryChargePkr: Number(data.deliveryChargePkr || 0),
          grandTotalPkr: Number(data.grandTotalPkr || 0),
          paymentMethod: 'Cash on Delivery',
          status: data.status || 'Pending WhatsApp Verification',
          isDemoRecord: false,
        };
      });
      setOrders(loaded);
    } catch (error) {
      pushToast('error', `Could not load orders: ${extractReadableError(error)}`);
      try {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } catch {
        // Logged
      }
    } finally {
      setOrdersLoading(false);
    }
  };

  // Startup boot: test Firestore connection & load catalog
  useEffect(() => {
    let active = true;
    (async () => {
      const reachable = await testConnection();
      if (!active) return;
      setFirestoreReachable(reachable);
      await refreshCatalog();
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAdminUser(user);
      setAuthReady(true);
      if (user) {
        const ok = await verifyAdminDoc(user);
        if (ok) {
          await refreshOrders();
        } else {
          setOrders([]);
        }
      } else {
        setIsAdminAuthorized(false);
        setOrders([]);
      }
    });
    return unsubscribe;
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalPkr = useMemo(
    () => cart.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0),
    [cart]
  );

  const cartDeliveryPkr = useMemo(() => {
    if (cart.length === 0) return 0;
    if (
      deliverySettings.freeShippingThresholdPkr > 0 &&
      cartSubtotalPkr >= deliverySettings.freeShippingThresholdPkr
    ) {
      return 0;
    }
    return deliverySettings.flatRatePkr;
  }, [cart.length, cartSubtotalPkr, deliverySettings]);

  const cartGrandTotalPkr = cartSubtotalPkr + cartDeliveryPkr;

  const addToCart = (
    product: Product,
    selectedSize: ProductSize,
    selectedColor: ProductColorOption,
    quantity: number
  ): boolean => {
    if (product.stock <= 0) {
      pushToast('error', `${product.name} is currently out of stock.`);
      return false;
    }

    const cartKey = `${product.id}__${selectedSize}__${selectedColor.name}`;
    const existingQtyForProduct = cart
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (existingQtyForProduct + quantity > product.stock) {
      const remaining = Math.max(0, product.stock - existingQtyForProduct);
      pushToast(
        'error',
        remaining > 0
          ? `Only ${remaining} more unit(s) of ${product.name} available in stock.`
          : `Maximum available stock (${product.stock}) for ${product.name} is already in your bag.`
      );
      return false;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          category: product.category,
          subcategory: product.subcategory,
          pricePkr: product.pricePkr,
          image:
            product.colorImages?.[selectedColor.name] ||
            product.images[0] ||
            '',
          selectedSize,
          selectedColor,
          quantity,
        },
      ];
    });

    pushToast(
      'success',
      `Added ${product.name} (${selectedSize}, ${selectedColor.name}) to your bag.`
    );
    return true;
  };

  const updateCartItemQuantity = (cartKey: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      removeFromCart(cartKey);
      return;
    }
    const target = cart.find((item) => item.cartKey === cartKey);
    if (!target) return;

    const product = products.find((p) => p.id === target.productId);
    if (!product) {
      pushToast('error', 'Product is no longer in the catalog.');
      return;
    }

    const otherQty = cart
      .filter((item) => item.productId === target.productId && item.cartKey !== cartKey)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (otherQty + nextQuantity > product.stock) {
      pushToast(
        'error',
        `Cannot exceed available stock (${product.stock}) for ${product.name}.`
      );
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: nextQuantity } : item
      )
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const validateCartStock = (): { valid: boolean; issues: string[] } => {
    const issues: string[] = [];
    const totalsByProduct = new Map<string, number>();

    for (const item of cart) {
      totalsByProduct.set(
        item.productId,
        (totalsByProduct.get(item.productId) || 0) + item.quantity
      );
    }

    for (const [productId, requestedQty] of totalsByProduct.entries()) {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        issues.push('One or more items in your bag are no longer available.');
        continue;
      }
      if (product.stock <= 0) {
        issues.push(`${product.name} is out of stock.`);
      } else if (requestedQty > product.stock) {
        issues.push(
          `${product.name}: requested ${requestedQty}, but only ${product.stock} in stock.`
        );
      }
    }

    return { valid: issues.length === 0, issues };
  };

  const submitOrderToFirestore = async (
    customer: CustomerOrderInput
  ): Promise<{ ok: boolean; order?: OrderRecord; error?: string }> => {
    if (cart.length === 0) {
      return { ok: false, error: 'Your shopping bag is empty.' };
    }
    const stockCheck = validateCartStock();
    if (!stockCheck.valid) {
      return { ok: false, error: stockCheck.issues.join(' ') };
    }

    const orderPayload = {
      customer,
      items: cart.map((item) => ({ ...item })),
      subtotalPkr: cartSubtotalPkr,
      deliveryChargePkr: cartDeliveryPkr,
      grandTotalPkr: cartGrandTotalPkr,
      paymentMethod: 'Cash on Delivery' as const,
      status: 'Pending WhatsApp Verification' as OrderStatus,
      createdAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, 'orders'), orderPayload);
      const savedOrder: OrderRecord = {
        id: docRef.id,
        createdAt: new Date().toISOString(),
        customer,
        items: orderPayload.items,
        subtotalPkr: orderPayload.subtotalPkr,
        deliveryChargePkr: orderPayload.deliveryChargePkr,
        grandTotalPkr: orderPayload.grandTotalPkr,
        paymentMethod: 'Cash on Delivery',
        status: 'Pending WhatsApp Verification',
        isDemoRecord: false,
      };
      setCart([]);
      pushToast(
        'success',
        `Order ${docRef.id} saved (${formatPKR(savedOrder.grandTotalPkr)} COD).`
      );
      return { ok: true, order: savedOrder };
    } catch (error) {
      const readable = extractReadableError(error);
      try {
        handleFirestoreError(error, OperationType.CREATE, 'orders');
      } catch {
        // Logged
      }
      return {
        ok: false,
        error: `Could not save order to Firestore (${readable}). Make sure Firestore security rules are updated in Firebase Console.`,
      };
    }
  };

  const loginAdminWithEmail = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const ok = await verifyAdminDoc(cred.user);
      if (ok) {
        await refreshOrders();
        pushToast('success', `Signed in as ${cred.user.email}`);
      } else {
        pushToast(
          'info',
          'Signed in, but your UID needs to be added to Firestore collection "admins".'
        );
      }
      return { ok: true };
    } catch (error) {
      const msg = extractReadableError(error);
      return { ok: false, error: msg };
    }
  };

  const logoutAdmin = async () => {
    await signOut(auth);
    setOrders([]);
    setIsAdminAuthorized(false);
    pushToast('info', 'Signed out from Admin.');
  };

  const recheckAdminAuthorization = async () => {
    if (!auth.currentUser) return;
    const ok = await verifyAdminDoc(auth.currentUser);
    if (ok) {
      await refreshOrders();
      pushToast('success', 'Admin access verified.');
    } else {
      pushToast(
        'error',
        `Document admins/${auth.currentUser.uid} was not found in Firestore.`
      );
    }
  };

  const seedStarterCatalogToFirestore = async () => {
    if (!isAdminAuthorized) {
      pushToast('error', 'Admin authorization required.');
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const item of INITIAL_DEMO_PRODUCTS) {
        const { id, ...rest } = item;
        batch.set(doc(db, 'products', id), rest);
      }
      batch.set(doc(db, 'settings', 'store'), {
        categories: INITIAL_CATEGORIES,
        deliverySettings: INITIAL_DELIVERY_SETTINGS,
      });
      await batch.commit();
      await refreshCatalog();
      pushToast(
        'success',
        `Seeded ${INITIAL_DEMO_PRODUCTS.length} starter products and store settings to Firestore.`
      );
    } catch (error) {
      pushToast('error', `Seed failed: ${extractReadableError(error)}`);
      try {
        handleFirestoreError(error, OperationType.WRITE, 'products');
      } catch {
        // Logged
      }
    }
  };

  const addProduct = async (productInput: Omit<Product, 'id'>): Promise<boolean> => {
    try {
      const docRef = await addDoc(collection(db, 'products'), productInput);
      const newProd: Product = { ...productInput, id: docRef.id };
      setProducts((prev) =>
        catalogSource === 'starter-preview' ? [newProd] : [newProd, ...prev]
      );
      setCatalogSource('firestore');
      pushToast('success', `Saved "${newProd.name}" to Firestore.`);
      return true;
    } catch (error) {
      pushToast('error', `Save failed: ${extractReadableError(error)}`);
      try {
        handleFirestoreError(error, OperationType.CREATE, 'products');
      } catch {
        // Logged
      }
      return false;
    }
  };

  const updateProduct = async (updated: Product): Promise<boolean> => {
    try {
      const { id, ...rest } = updated;
      await setDoc(doc(db, 'products', id), rest, { merge: true });
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setCatalogSource('firestore');
      pushToast('success', `Updated "${updated.name}" in Firestore.`);
      return true;
    } catch (error) {
      pushToast('error', `Update failed: ${extractReadableError(error)}`);
      try {
        handleFirestoreError(error, OperationType.UPDATE, `products/${updated.id}`);
      } catch {
        // Logged
      }
      return false;
    }
  };

  const deleteProduct = async (productId: string): Promise<boolean> => {
    const target = products.find((p) => p.id === productId);
    try {
      await deleteDoc(doc(db, 'products', productId));
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      if (target) {
        pushToast('info', `Deleted "${target.name}" from Firestore.`);
      }
      return true;
    } catch (error) {
      pushToast('error', `Delete failed: ${extractReadableError(error)}`);
      try {
        handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
      } catch {
        // Logged
      }
      return false;
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus
  ): Promise<boolean> => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
      );
      pushToast('success', `Order ${orderId} updated to "${status}".`);
      return true;
    } catch (error) {
      pushToast('error', `Status update failed: ${extractReadableError(error)}`);
      try {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      } catch {
        // Logged
      }
      return false;
    }
  };

  const persistStoreSettings = async (
    nextCategories: CategoryGroup[],
    nextDelivery: DeliverySettings
  ): Promise<boolean> => {
    try {
      await setDoc(
        doc(db, 'settings', 'store'),
        { categories: nextCategories, deliverySettings: nextDelivery },
        { merge: true }
      );
      setCategories(nextCategories);
      setDeliverySettings(nextDelivery);
      return true;
    } catch (error) {
      pushToast('error', `Could not save settings: ${extractReadableError(error)}`);
      try {
        handleFirestoreError(error, OperationType.WRITE, 'settings/store');
      } catch {
        // Logged
      }
      return false;
    }
  };

  const updateDeliverySettings = async (
    settings: DeliverySettings
  ): Promise<boolean> => {
    const ok = await persistStoreSettings(categories, settings);
    if (ok) pushToast('success', 'Delivery settings saved to Firestore.');
    return ok;
  };

  const addSubcategory = async (categoryId: string, subcategoryName: string) => {
    const trimmed = subcategoryName.trim();
    if (!trimmed) return;
    const next = categories.map((cat) =>
      cat.id === categoryId && !cat.subcategories.includes(trimmed)
        ? { ...cat, subcategories: [...cat.subcategories, trimmed] }
        : cat
    );
    const ok = await persistStoreSettings(next, deliverySettings);
    if (ok) pushToast('success', `Added "${trimmed}" subcategory.`);
  };

  const removeSubcategory = async (
    categoryId: string,
    subcategoryName: string
  ) => {
    const next = categories.map((cat) =>
      cat.id === categoryId
        ? {
            ...cat,
            subcategories: cat.subcategories.filter((s) => s !== subcategoryName),
          }
        : cat
    );
    const ok = await persistStoreSettings(next, deliverySettings);
    if (ok) pushToast('info', `Removed "${subcategoryName}" subcategory.`);
  };

  const addCategoryGroup = async (
    label: string,
    initialSubcategory: string
  ) => {
    const trimmed = label.trim();
    const subTrimmed = initialSubcategory.trim() || 'All';
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (categories.some((c) => c.id === id)) {
      pushToast('error', `Category "${trimmed}" already exists.`);
      return;
    }
    const next = [...categories, { id, label: trimmed, subcategories: [subTrimmed] }];
    const ok = await persistStoreSettings(next, deliverySettings);
    if (ok) pushToast('success', `Created category "${trimmed}".`);
  };

  return (
    <StoreContext.Provider
      value={{
        catalogSource,
        firestoreReachable,
        firestoreError,
        authReady,
        adminUser,
        isAdminAuthorized,
        checkingAdminRole,
        products,
        categories,
        cart,
        deliverySettings,
        orders,
        ordersLoading,
        toasts,
        cartCount,
        cartSubtotalPkr,
        cartDeliveryPkr,
        cartGrandTotalPkr,
        pushToast,
        dismissToast,
        addToCart,
        updateCartItemQuantity,
        removeFromCart,
        clearCart,
        validateCartStock,
        submitOrderToFirestore,
        loginAdminWithEmail,
        logoutAdmin,
        recheckAdminAuthorization,
        refreshCatalog,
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
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
