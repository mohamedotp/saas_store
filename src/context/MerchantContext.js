'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { INITIAL_SHIPPING_ZONES, INITIAL_STORE_SCHEMA } from '@/lib/merchant-data';
import { getPlanConfig, normalizePlanKey } from '@/lib/plans';

const SCHEMA_STORAGE_KEY = 'rawaj_store_schema_v1';

const EMPTY_STORE = {
  id: 'default-store',
  name: 'متجري الجديد',
  category: 'fashion',
  categoryLabel: 'ملابس وأزياء',
  description: '',
  subdomain: 'my-store',
  customDomain: '',
  status: 'active',
  logoText: 'م',
  logoColor: '#059669',
  phone: '',
  whatsapp: '',
  email: '',
  address: 'مصر',
  planId: 'free',
  renewalDate: '—',
};

const DEFAULT_USER = { name: 'تاجر رَوَاج', email: '' };

const MerchantContext = createContext(null);

export function MerchantProvider({ children }) {
  const [loadingDb, setLoadingDb] = useState(true);
  // Keep initial state identical on SSR and first client render to avoid hydration mismatch
  const [merchantUser, setMerchantUser] = useState(DEFAULT_USER);
  const [stores, setStores] = useState([EMPTY_STORE]);
  const [activeStoreId, setActiveStoreId] = useState(EMPTY_STORE.id);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [shippingZones, setShippingZones] = useState(INITIAL_SHIPPING_ZONES);
  const [planKey, setPlanKey] = useState('FREE');
  const [storeSchema, setStoreSchema] = useState(INITIAL_STORE_SCHEMA);

  const applyOverviewData = useCallback((d) => {
    if (!d) return;
    if (d.user) setMerchantUser(d.user);
    if (d.store) {
      setStores([d.store]);
      setActiveStoreId(d.store.id);
      if (Array.isArray(d.store.shippingZones) && d.store.shippingZones.length > 0) {
        setShippingZones(d.store.shippingZones);
      }
      if (d.store.storeSchema) {
        setStoreSchema(d.store.storeSchema);
      }
    }
    setProducts(d.products || []);
    setCategories(d.categories || []);
    setOrders(d.orders || []);
    setCustomers(d.customers || []);
    setDiscounts(d.promotions || []);
    setNotifications(d.notifications || []);
    setPlanKey(normalizePlanKey(d.plan || 'FREE'));
  }, []);

  const loadFromDatabase = useCallback(async () => {
    try {
      let res = await fetch('/api/merchant/overview');

      // If session cookie is missing but local auth user exists, auto-provision DB session
      if (res.status === 401 && typeof window !== 'undefined') {
        try {
          const raw =
            localStorage.getItem('rawaj_mock_auth_user') ||
            sessionStorage.getItem('rawaj_mock_auth_user');
          if (raw) {
            const parsed = JSON.parse(raw);
            await fetch('/api/merchant/provision', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: parsed.name || parsed.fullName || parsed.identifier,
                email: parsed.email,
                plan: parsed.plan || 'FREE',
              }),
            });
            res = await fetch('/api/merchant/overview');
          }
        } catch {
          // Ignore
        }
      }

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          applyOverviewData(json.data);
        }
      }
    } catch {
      // Keep current state if offline
    } finally {
      setLoadingDb(false);
    }
  }, [applyOverviewData]);

  useEffect(() => {
    let active = true;
    try {
      const savedSchema = localStorage.getItem(SCHEMA_STORAGE_KEY);
      if (savedSchema) {
        const parsedSchema = JSON.parse(savedSchema);
        Promise.resolve().then(() => {
          if (active) setStoreSchema(parsedSchema);
        });
      }
      const rawUser =
        localStorage.getItem('rawaj_mock_auth_user') ||
        sessionStorage.getItem('rawaj_mock_auth_user');
      if (rawUser) {
        const parsedUser = JSON.parse(rawUser);
        Promise.resolve().then(() => {
          if (active) setMerchantUser(parsedUser);
        });
      }
    } catch {
      // Ignore
    }

    (async () => {
      try {
        let res = await fetch('/api/merchant/overview');
        if (res.status === 401) {
          const raw =
            localStorage.getItem('rawaj_mock_auth_user') ||
            sessionStorage.getItem('rawaj_mock_auth_user');
          if (raw) {
            const parsed = JSON.parse(raw);
            await fetch('/api/merchant/provision', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: parsed.name || parsed.fullName || parsed.identifier,
                email: parsed.email,
                plan: parsed.plan || 'FREE',
              }),
            });
            res = await fetch('/api/merchant/overview');
          }
        }
        if (res.ok) {
          const json = await res.json();
          if (active && json.success && json.data) {
            applyOverviewData(json.data);
          }
        }
      } catch {
        // Ignore
      } finally {
        if (active) setLoadingDb(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [applyOverviewData]);

  useEffect(() => {
    try {
      localStorage.setItem(SCHEMA_STORAGE_KEY, JSON.stringify(storeSchema));
    } catch {
      // Ignore
    }
  }, [storeSchema]);

  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0] || EMPTY_STORE;
  const planConfig = getPlanConfig(planKey);

  const canUseFeature = (featureKey) => Boolean(planConfig.features?.[featureKey]);

  const isLimitReached = (resourceKey) => {
    const limit = planConfig.limits?.[resourceKey];
    if (!limit || limit === Infinity) return false;
    if (resourceKey === 'products') return products.length >= limit;
    if (resourceKey === 'ordersPerMonth') return orders.length >= limit;
    return false;
  };

  const updateActiveStore = async (updates) => {
    setStores((prev) =>
      prev.map((s) => (s.id === activeStore.id ? { ...s, ...updates } : s))
    );
    try {
      await fetch('/api/merchant/store', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
    } catch {
      // Ignore
    }
  };

  const createStoreFromWizard = async (payload) => {
    const newStore = {
      ...EMPTY_STORE,
      id: `store-${Date.now()}`,
      name: payload.name,
      category: payload.category,
      categoryLabel: payload.categoryLabel || payload.category,
      description: payload.description || '',
      subdomain: payload.subdomain,
      logoText: payload.logoText || payload.name?.trim()?.[0] || 'م',
      planId: planKey.toLowerCase(),
    };
    setStores((prev) => [newStore, ...prev]);
    setActiveStoreId(newStore.id);
    await updateActiveStore({ name: payload.name });
    return newStore;
  };

  const addProduct = async (product) => {
    const optimistic = { ...product, id: `prod-${Date.now()}`, soldCount: 0 };
    setProducts((prev) => [optimistic, ...prev]);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: product.name,
          unit: 'PIECE',
          variants: [
            {
              sku: product.sku || `SKU-${Date.now().toString().slice(-5)}`,
              costPrice: Math.max(0, Math.round((product.price || 0) * 0.7)),
              sellingPrice: Math.max(1, Number(product.price) || 1),
              discountPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
              size: product.sizes?.[0] || null,
              color: product.colors?.[0] || null,
              imageUrl: product.image || null,
              initialQuantity: Number(product.stock) || 0,
            },
          ],
        }),
      });
      if (res.ok) {
        await loadFromDatabase();
      }
    } catch {
      // Keep optimistic entry
    }
  };

  const updateProduct = (id, updates) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const deleteProduct = async (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
    } catch {
      // Ignore
    }
  };

  const addCategory = async (cat) => {
    const optimistic = { ...cat, id: `cat-${Date.now()}`, productCount: 0 };
    setCategories((prev) => [optimistic, ...prev]);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cat.name }),
      });
      if (res.ok) {
        await loadFromDatabase();
      }
    } catch {
      // Keep optimistic
    }
  };

  const updateCategory = (id, updates) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const updateOrderStatus = async (id, updates) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...updates } : o)));
    try {
      const target = orders.find((o) => o.id === id);
      const targetId = target?.rawId || id;
      await fetch(`/api/merchant/orders/${targetId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
    } catch {
      // Ignore
    }
  };

  const addDiscount = async (disc) => {
    const optimistic = { ...disc, id: `disc-${Date.now()}`, usageCount: 0 };
    setDiscounts((prev) => [optimistic, ...prev]);
    try {
      const res = await fetch('/api/promotions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: disc.code,
          code: disc.code,
          type: disc.type === 'percentage' ? 'PERCENTAGE' : 'FIXED_AMOUNT',
          value: Math.max(1, Number(disc.value) || 1),
          minOrderAmount: Number(disc.minOrder) || 0,
        }),
      });
      if (res.ok) {
        await loadFromDatabase();
      }
    } catch {
      // Keep optimistic
    }
  };

  const toggleDiscount = (id) => {
    setDiscounts((prev) => prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
  };

  const deleteDiscount = (id) => {
    setDiscounts((prev) => prev.filter((d) => d.id !== id));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const updateShippingZones = async (zones) => {
    setShippingZones(zones);
    try {
      await fetch('/api/merchant/store', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shippingZones: zones }),
      });
    } catch {
      // Ignore
    }
  };

  const updateStoreSchema = (updater) => {
    setStoreSchema((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      fetch('/api/merchant/store', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeSchema: next }),
      }).catch(() => {});
      return next;
    });
  };

  const changePlan = async (nextPlan) => {
    const normalized = normalizePlanKey(nextPlan);
    setPlanKey(normalized);
    setStores((prev) =>
      prev.map((s) =>
        s.id === activeStore.id ? { ...s, planId: normalized.toLowerCase() } : s
      )
    );
    try {
      await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: normalized }),
      });
    } catch {
      // Ignore
    }
  };

  return (
    <MerchantContext.Provider
      value={{
        loadingDb,
        merchantUser,
        stores,
        activeStore,
        categories,
        products,
        orders,
        customers,
        discounts,
        notifications,
        shippingZones,
        storeSchema,
        planKey,
        planConfig,
        canUseFeature,
        isLimitReached,
        changePlan,
        refreshFromDb: loadFromDatabase,
        setActiveStoreId,
        updateActiveStore,
        createStoreFromWizard,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateOrderStatus,
        addDiscount,
        toggleDiscount,
        deleteDiscount,
        markAllNotificationsRead,
        updateShippingZones,
        updateStoreSchema,
      }}
    >
      {children}
    </MerchantContext.Provider>
  );
}

export function useMerchant() {
  const ctx = useContext(MerchantContext);
  if (!ctx) {
    throw new Error('useMerchant must be used within MerchantProvider');
  }
  return ctx;
}
