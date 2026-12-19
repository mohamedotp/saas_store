'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Store,
  Crown,
  CreditCard,
  LayoutTemplate,
  TicketPercent,
  Megaphone,
  BarChart3,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  Database,
  ExternalLink,
  ChevronLeft,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { useTheme } from '@/context/ThemeContext';

const ADMIN_NAV = [
  { label: 'نظرة عامة', href: '/admin', icon: LayoutDashboard },
  { label: 'التجار', href: '/admin/merchants', icon: Users },
  { label: 'المتاجر', href: '/admin/stores', icon: Store },
  { label: 'الاشتراكات والخطط', href: '/admin/subscriptions', icon: Crown },
  { label: 'المدفوعات والاسترداد', href: '/admin/payments', icon: CreditCard },
  { label: 'إدارة القوالب', href: '/admin/templates', icon: LayoutTemplate },
  { label: 'كوبونات المنصة', href: '/admin/coupons', icon: TicketPercent },
  { label: 'الحملات الإعلانية', href: '/admin/advertisements', icon: Megaphone },
  { label: 'تحليلات المنصة', href: '/admin/analytics', icon: BarChart3 },
  { label: 'إعدادات المنصة', href: '/admin/settings', icon: Settings },
];

const ROUTE_TITLES = {
  admin: 'إدارة المنصة',
  merchants: 'التجار',
  stores: 'المتاجر',
  subscriptions: 'الاشتراكات والخطط',
  payments: 'المدفوعات',
  templates: 'القوالب',
  coupons: 'الكوبونات',
  advertisements: 'الإعلانات',
  analytics: 'التحليلات',
  settings: 'الإعدادات',
};

export function AdminShell({ children }) {
  const pathname = usePathname();
  const { supabaseStatus, settings } = useAdmin();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (href) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(href + '/');
  };

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = segments.map((seg, idx) => ({
    label: ROUTE_TITLES[seg] || seg,
    href: '/' + segments.slice(0, idx + 1).join('/'),
    isLast: idx === segments.length - 1,
  }));

  return (
    <div className="min-h-screen flex bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Executive Dark Indigo Sidebar */}
      <aside className="hidden lg:flex flex-col w-68 bg-slate-900 text-slate-200 border-l border-slate-800 shrink-0">
        <div className="h-16 px-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <span className="text-sm font-extrabold text-white block truncate">
              {settings.platformName}
            </span>
            <span className="text-[11px] font-semibold text-indigo-400">
              لوحة مالك المنصة (Super Admin)
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-slate-800 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-800/80 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <span>لوحة التاجر</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
          >
            <span>الموقع العام</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/70 backdrop-blur-sm flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 bg-slate-900 text-slate-200 h-full flex flex-col border-l border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-extrabold text-white">لوحة مالك المنصة</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      active ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="القائمة"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
              {breadcrumbs.map((c) => (
                <span key={c.href} className="flex items-center gap-1.5">
                  {c.href !== '/admin' && <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />}
                  {c.isLast ? (
                    <span className="font-extrabold text-slate-900 dark:text-white">{c.label}</span>
                  ) : (
                    <Link href={c.href} className="text-slate-500 hover:text-indigo-600">
                      {c.label}
                    </Link>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Supabase Live Status */}
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                supabaseStatus.connected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20'
                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>
                {supabaseStatus.connected ? 'Supabase متصل' : 'Supabase جاهز (وضع تجريبي)'}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تبديل المظهر"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
