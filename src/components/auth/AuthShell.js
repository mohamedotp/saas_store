'use client';

import Link from 'next/link';
import { Store, Sun, Moon, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const HIGHLIGHTS = [
  'إطلاق متجرك الإلكتروني خلال دقائق بدون خبرة برمجية',
  'إدارة المنتجات، الطلبات، والمخزون من مكان واحد',
  'دعم الجنيه المصري وبوابات الدفع والشحن المحلية',
];

export function AuthShell({ title, subtitle, children }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <header className="w-full px-4 sm:px-8 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white block leading-none">
              رَوَاج
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              منصة المتاجر الذكية
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            العودة للرئيسية
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Auth Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-xl shadow-slate-200/50 dark:shadow-black/50 p-6 sm:p-10">
              <div className="mb-7">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
              {children}
            </div>
          </div>

          {/* Side Brand Panel (Desktop) */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white p-8 shadow-xl shadow-emerald-900/15 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                بيئة آمنة للتجار في مصر
              </div>

              <h2 className="text-2xl font-extrabold leading-snug">
                ابدأ رحلتك في التجارة الإلكترونية بثقة
              </h2>
              <p className="text-sm text-emerald-50/90 leading-relaxed">
                انضم إلى مئات التجار الذين يستخدمون منصة رَوَاج لإدارة متاجرهم الإلكترونية ومتابعة مبيعاتهم لحظة بلحظة.
              </p>

              <ul className="space-y-3 pt-2">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0 mt-1" />
                    <span className="text-emerald-50">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-white/15 text-xs text-emerald-100">
                بدون عمولة على المبيعات • دعم فني عربي متواصل
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
