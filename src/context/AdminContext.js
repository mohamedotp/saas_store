'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ADMIN_MERCHANTS,
  INITIAL_ADMIN_STORES,
  INITIAL_ADMIN_SUBSCRIPTIONS,
  INITIAL_SUBSCRIPTION_EVENTS,
  INITIAL_ADMIN_PAYMENTS,
  INITIAL_ADMIN_TEMPLATES,
  INITIAL_ADMIN_COUPONS,
  INITIAL_ADMIN_ADS,
  INITIAL_PLATFORM_SETTINGS,
} from '@/lib/admin-data';
import { checkSupabaseConnection } from '@/lib/supabase/admin-service';

const ADMIN_STORAGE_KEY = 'rawaj_super_admin_state_v1';

const DEFAULT_ADMIN_STATE = {
  merchants: INITIAL_ADMIN_MERCHANTS,
  stores: INITIAL_ADMIN_STORES,
  subscriptions: INITIAL_ADMIN_SUBSCRIPTIONS,
  subscriptionEvents: INITIAL_SUBSCRIPTION_EVENTS,
  payments: INITIAL_ADMIN_PAYMENTS,
  templates: INITIAL_ADMIN_TEMPLATES,
  coupons: INITIAL_ADMIN_COUPONS,
  ads: INITIAL_ADMIN_ADS,
  settings: INITIAL_PLATFORM_SETTINGS,
};

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [state, setState] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(ADMIN_STORAGE_KEY);
        if (saved) return { ...DEFAULT_ADMIN_STATE, ...JSON.parse(saved) };
      } catch {
        // Ignore storage errors
      }
    }
    return DEFAULT_ADMIN_STATE;
  });

  const [supabaseStatus, setSupabaseStatus] = useState({
    checked: false,
    connected: false,
    urlConfigured: false,
  });

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    let active = true;
    checkSupabaseConnection().then((res) => {
      if (active) {
        setSupabaseStatus({ checked: true, ...res });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Merchants
  const toggleMerchantStatus = (id) =>
    setState((prev) => ({
      ...prev,
      merchants: prev.merchants.map((m) =>
        m.id === id ? { ...m, status: m.status === 'active' ? 'suspended' : 'active' } : m
      ),
    }));

  // Stores
  const toggleStoreStatus = (id) =>
    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === id ? { ...s, status: s.status === 'active' ? 'suspended' : 'active' } : s
      ),
    }));

  // Payments Refund
  const refundPayment = (id) =>
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => (p.id === id ? { ...p, status: 'refunded' } : p)),
    }));

  // Templates
  const addTemplate = (tpl) =>
    setState((prev) => ({
      ...prev,
      templates: [{ ...tpl, id: `tpl-${Date.now()}`, usageCount: 0 }, ...prev.templates],
    }));

  const updateTemplate = (id, updates) =>
    setState((prev) => ({
      ...prev,
      templates: prev.templates.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));

  const toggleTemplatePublish = (id) =>
    setState((prev) => ({
      ...prev,
      templates: prev.templates.map((t) =>
        t.id === id ? { ...t, published: !t.published } : t
      ),
    }));

  // Coupons
  const addCoupon = (coupon) =>
    setState((prev) => ({
      ...prev,
      coupons: [{ ...coupon, id: `ac-${Date.now()}`, usageCount: 0 }, ...prev.coupons],
    }));

  const toggleCoupon = (id) =>
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
    }));

  const deleteCoupon = (id) =>
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== id),
    }));

  // Advertisements
  const addAd = (ad) =>
    setState((prev) => ({
      ...prev,
      ads: [
        { ...ad, id: `ad-${Date.now()}`, impressions: 0, clicks: 0, revenue: 0 },
        ...prev.ads,
      ],
    }));

  const toggleAd = (id) =>
    setState((prev) => ({
      ...prev,
      ads: prev.ads.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    }));

  // Platform Settings
  const updateSettings = (updates) =>
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));

  return (
    <AdminContext.Provider
      value={{
        ...state,
        supabaseStatus,
        toggleMerchantStatus,
        toggleStoreStatus,
        refundPayment,
        addTemplate,
        updateTemplate,
        toggleTemplatePublish,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        addAd,
        toggleAd,
        updateSettings,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
