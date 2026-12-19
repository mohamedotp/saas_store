'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Store,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Percent,
  BarChart3,
  Palette,
  Globe,
  Truck,
  CreditCard,
  Crown,
  Settings,
  Wand2,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  ExternalLink,
  Check,
  PanelRightClose,
  PanelRightOpen,
  Lock,
  Share2,
  CheckCircle2,
} from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { useTheme } from '@/context/ThemeContext';

const NAV_GROUPS = [
  {
    title: 'نظرة عامة والمتجر',
    items: [
      { label: 'لوحة التحكم', href: '/dashboard', icon: LayoutDashboard },
      { label: 'إعدادات المتجر', href: '/dashboard/store', icon: Store },
      { label: 'منشئ المتجر المرئي', href: '/dashboard/builder', icon: Wand2 },
    ],
  },
  {
    title: 'المبيعات والكتالوج',
    items: [
      { label: 'المنتجات', href: '/dashboard/products', icon: Package },
      { label: 'التصنيفات', href: '/dashboard/categories', icon: FolderTree },
      { label: 'الطلبات', href: '/dashboard/orders', icon: ShoppingCart },
      { label: 'العملاء', href: '/dashboard/customers', icon: Users },
      { label: 'أكواد الخصم', href: '/dashboard/discounts', icon: Percent },
      { label: 'التحليلات والتقارير', href: '/dashboard/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'التصميم والتشغيل',
    items: [
      { label: 'تصميم المتجر', href: '/dashboard/design', icon: Palette },
      { label: 'النطاقات (Domains)', href: '/dashboard/domains', icon: Globe, featureKey: 'customDomain' },
      { label: 'الشحن والتوصيل', href: '/dashboard/shipping', icon: Truck },
      { label: 'بوابات الدفع', href: '/dashboard/payments', icon: CreditCard },
    ],
  },
  {
    title: 'الحساب والفوترة',
    items: [
      { label: 'الاشتراك والفواتير', href: '/dashboard/subscription', icon: Crown },
      { label: 'الإعدادات العامة', href: '/dashboard/settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES = {
  dashboard: 'لوحة التحكم',
  store: 'إعدادات المتجر',
  products: 'المنتجات',
  categories: 'التصنيفات',
  orders: 'الطلبات',
  customers: 'العملاء',
  discounts: 'أكواد الخصم',
  analytics: 'التحليلات والتقارير',
  design: 'تصميم المتجر',
  domains: 'النطاقات',
  shipping: 'الشحن والتوصيل',
  payments: 'بوابات الدفع',
  subscription: 'الاشتراك والباقات',
  settings: 'الإعدادات العامة',
  builder: 'منشئ المتجر',
  themes: 'معرض القوالب',
  editor: 'المحرر المرئي',
  preview: 'معاينة المتجر',
};

export function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    merchantUser,
    stores,
    activeStore,
    setActiveStoreId,
    notifications,
    markAllNotificationsRead,
    planConfig,
    canUseFeature,
  } = useMerchant();
  const { theme, toggleTheme } = useTheme();

  const displayName = merchantUser?.name || merchantUser?.fullName || 'تاجر رَوَاج';
  const displayInitial = displayName.trim()[0] || 'ت';

  const handleLogout = async () => {
    try {
      localStorage.removeItem('rawaj_mock_auth_user');
      sessionStorage.removeItem('rawaj_mock_auth_user');
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore
    }
    router.push('/login');
  };

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [storeMenuOpen, setStoreMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const storePath = `/store/${activeStore.subdomain || 'my-store'}`;

  const handleCopyStoreLink = () => {
    if (typeof window === 'undefined') return;
    const fullUrl = `${window.location.origin}${storePath}`;
    navigator.clipboard?.writeText(fullUrl).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = segments.map((seg, idx) => ({
    label: ROUTE_TITLES[seg] || seg,
    href: '/' + segments.slice(0, idx + 1).join('/'),
    isLast: idx === segments.length - 1,
  }));

  const isNavActive = (href) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-200 shrink-0 ${
          collapsed ? 'w-20' : 'w-68'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 font-extrabold">
              <Store className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="text-base font-extrabold text-slate-900 dark:text-white block leading-none">
                  رَوَاج
                </span>
                <span className="text-[11px] text-slate-500">لوحة التاجر</span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            aria-label={collapsed ? 'توسيع القائمة' : 'طي القائمة'}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {collapsed ? (
              <PanelRightOpen className="w-4 h-4" />
            ) : (
              <PanelRightClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p className="px-3 mb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavActive(item.href);
                  const locked = item.featureKey && !canUseFeature(item.featureKey);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        active
                          ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      } ${collapsed ? 'justify-center' : ''}`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && locked && <Lock className="w-3.5 h-3.5 opacity-60 shrink-0" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Store Preview Shortcut */}
        {!collapsed && (
          <div className="p-3 border-t border-slate-200 dark:border-slate-800">
            <Link
              href="/dashboard/builder/preview"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300 transition-colors"
            >
              <span>معاينة المتجر الحي</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 backdrop-blur-sm flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 bg-white dark:bg-slate-900 h-full flex flex-col border-l border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                لوحة تاجر رَوَاج
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
              {NAV_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="px-3 mb-1.5 text-[11px] font-bold text-slate-400">{group.title}</p>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isNavActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                            active
                              ? 'bg-emerald-600 text-white'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح القائمة"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Store Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setStoreMenuOpen((p) => !p);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500/40 transition-colors cursor-pointer"
              >
                <span
                  className="w-6 h-6 rounded-lg text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: activeStore.logoColor || '#059669' }}
                >
                  {activeStore.logoText}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate max-w-[120px] sm:max-w-[180px]">
                  {activeStore.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {storeMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-50">
                  <p className="px-3 py-1.5 text-[11px] font-bold text-slate-400">
                    متاجرك ({stores.length})
                  </p>
                  {stores.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setActiveStoreId(st.id);
                        setStoreMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-right text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-6 h-6 rounded-lg text-white text-xs font-bold flex items-center justify-center"
                          style={{ backgroundColor: st.logoColor || '#059669' }}
                        >
                          {st.logoText}
                        </span>
                        <div>
                          <p className="text-slate-900 dark:text-white font-bold">{st.name}</p>
                          <p className="text-[10px] text-slate-400">{st.subdomain}.rawaj.eg</p>
                        </div>
                      </div>
                      {st.id === activeStore.id && (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  ))}
                  <div className="mt-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <Link
                      href="/dashboard/builder"
                      onClick={() => setStoreMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-xs font-bold text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                    >
                      + إنشاء متجر جديد
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Visit Store & Share Link */}
            <div className="hidden md:flex items-center gap-1.5">
              <Link
                href={storePath}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20 text-xs font-bold hover:bg-emerald-100 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>زيارة المتجر</span>
              </Link>
              <button
                type="button"
                onClick={handleCopyStoreLink}
                title="نسخ رابط المتجر للمشاركة"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>مشاركة</span>
                  </>
                )}
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تبديل المظهر"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setStoreMenuOpen(false);
                  setProfileOpen(false);
                }}
                aria-label="الإشعارات"
                className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      مركز الإشعارات
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-emerald-600 hover:underline cursor-pointer"
                    >
                      تحديد الكل كمقروء
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl text-xs ${
                          n.unread
                            ? 'bg-emerald-50/70 dark:bg-emerald-500/10'
                            : 'bg-slate-50 dark:bg-slate-800/50'
                        }`}
                      >
                        <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5">{n.desc}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                  setStoreMenuOpen(false);
                }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                  {displayInitial}
                </div>
                <span className="hidden sm:inline text-xs font-bold text-slate-800 dark:text-slate-200">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute left-0 mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-50 text-xs">
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                  >
                    <Settings className="w-4 h-4 text-slate-500" />
                    إعدادات الحساب
                  </Link>
                  <Link
                    href="/dashboard/subscription"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                  >
                    <Crown className="w-4 h-4 text-amber-500" />
                    الاشتراك والباقة ({planConfig.name})
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                  >
                    <ExternalLink className="w-4 h-4 text-slate-500" />
                    الموقع العام
                  </Link>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    تسجيل الخروج
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Breadcrumb Bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/50 dark:bg-slate-900/30 flex items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
            <Link href="/" className="text-slate-400 hover:text-emerald-600">
              الرئيسية
            </Link>
            {breadcrumbs.map((crumb) => (
              <span key={crumb.href} className="flex items-center gap-1.5">
                <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
                {crumb.isLast ? (
                  <span className="font-bold text-slate-900 dark:text-white">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="text-slate-500 hover:text-emerald-600">
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/subscription"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2.5 py-1 rounded-full"
            >
              <Crown className="w-3 h-3" />
              باقة {planConfig.name}
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {activeStore.subdomain}.rawaj.eg
            </span>
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
