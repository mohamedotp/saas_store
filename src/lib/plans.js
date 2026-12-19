export const PLAN_CONFIGS = {
  FREE: {
    id: 'free',
    dbKey: 'FREE',
    name: 'المجانية',
    price: 0,
    limits: {
      products: 25,
      ordersPerMonth: 50,
      staff: 1,
    },
    features: {
      customDomain: false,
      advancedAnalytics: false,
      onlinePayments: false,
      abandonedCart: false,
      allowedThemes: ['fashion', 'beauty'],
    },
  },
  STARTER: {
    id: 'starter',
    dbKey: 'STARTER',
    name: 'البداية',
    price: 299,
    limits: {
      products: 250,
      ordersPerMonth: Infinity,
      staff: 3,
    },
    features: {
      customDomain: true,
      advancedAnalytics: false,
      onlinePayments: true,
      abandonedCart: false,
      allowedThemes: ['fashion', 'electronics', 'beauty', 'food'],
    },
  },
  PRO: {
    id: 'pro',
    dbKey: 'PRO',
    name: 'الاحترافية',
    price: 499,
    limits: {
      products: Infinity,
      ordersPerMonth: Infinity,
      staff: 10,
    },
    features: {
      customDomain: true,
      advancedAnalytics: true,
      onlinePayments: true,
      abandonedCart: true,
      allowedThemes: ['fashion', 'electronics', 'beauty', 'furniture', 'food'],
    },
  },
  BUSINESS: {
    id: 'business',
    dbKey: 'BUSINESS',
    name: 'الأعمال',
    price: 999,
    limits: {
      products: Infinity,
      ordersPerMonth: Infinity,
      staff: Infinity,
    },
    features: {
      customDomain: true,
      advancedAnalytics: true,
      onlinePayments: true,
      abandonedCart: true,
      allowedThemes: ['fashion', 'electronics', 'beauty', 'furniture', 'food'],
    },
  },
};

export function normalizePlanKey(plan) {
  const upper = String(plan || 'FREE').toUpperCase();
  if (upper === 'BASIC') return 'STARTER';
  if (upper === 'ENTERPRISE') return 'BUSINESS';
  return PLAN_CONFIGS[upper] ? upper : 'FREE';
}

export function getPlanConfig(plan) {
  return PLAN_CONFIGS[normalizePlanKey(plan)];
}
