'use client';

import { useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Store,
  CheckCircle2,
  ArrowUpLeft,
  Sparkles,
} from 'lucide-react';

export function HeroPreview() {
  const [activeView, setActiveView] = useState('dashboard');

  return (
    <div className="relative">
      {/* Soft Glow */}
      <div className="absolute -inset-4 bg-gradient-to-tr from-emerald-500/20 via-teal-500/10 to-amber-500/15 blur-3xl rounded-[2.5rem] pointer-events-none" />

      <div className="relative rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/70 dark:shadow-slate-950/80 overflow-hidden">
        {/* Top Browser Chrome */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'dashboard'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              لوحة تحكم التاجر
            </button>
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeView === 'storefront'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              معاينة المتجر
            </button>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            متصل
          </span>
        </div>

        {activeView === 'dashboard' ? (
          <div className="p-5 sm:p-6 space-y-5">
            {/* Header Row */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">أهلاً بك، متجر أزياء النيل</p>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  ملخص الأداء اليومي
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                <TrendingUp className="w-3.5 h-3.5" />
                +24% هذا الأسبوع
              </span>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] mb-1.5">
                  <span>مبيعات الشهر</span>
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  48,250 <span className="text-xs font-semibold text-slate-500">ج.م</span>
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] mb-1.5">
                  <span>طلبات اليوم</span>
                  <ShoppingBag className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  34 <span className="text-xs font-semibold text-slate-500">طلب</span>
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] mb-1.5">
                  <span>المنتجات النشطة</span>
                  <Package className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  128 <span className="text-xs font-semibold text-slate-500">صنف</span>
                </p>
              </div>
            </div>

            {/* Mini Chart Bars */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  نمو المبيعات (آخر 7 أيام)
                </span>
                <span className="text-[11px] text-slate-500">بالجنيه المصري</span>
              </div>
              <div className="flex items-end justify-between gap-2 h-20 pt-2">
                {[42, 58, 49, 76, 68, 92, 84].map((height, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-500"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">أحدث الطلبات</p>
              {[
                { id: '#1048', customer: 'أحمد سامي - المعادي', amount: '1,290 ج.م', status: 'تم التأكيد' },
                { id: '#1047', customer: 'ندى طارق - سموحة', amount: '850 ج.م', status: 'جاري الشحن' },
              ].map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{order.id}</span>
                      <span className="text-slate-500 dark:text-slate-400 mr-2">{order.customer}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-slate-900 dark:text-white">{order.amount}</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 text-[10px] font-semibold">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Storefront Preview */
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <Store className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">أزياء النيل</span>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                nile-wear.rawaj.eg
              </span>
            </div>

            <div className="rounded-2xl bg-gradient-to-l from-emerald-600 to-teal-700 text-white p-5 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] bg-white/15 px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  تشكيلة الموسم الجديد
                </span>
                <h4 className="text-lg font-extrabold">خصم 20% على القطن المصري</h4>
                <p className="text-xs text-emerald-50">توصيل سريع لجميع محافظات مصر</p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-white text-emerald-700 flex items-center justify-center shrink-0">
                <ArrowUpLeft className="w-5 h-5" />
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { title: 'تيشيرت أوفر سايز', price: '450 ج.م', tone: 'bg-emerald-100 dark:bg-emerald-950' },
                { title: 'جاكيت جينز كلاسيك', price: '1,290 ج.م', tone: 'bg-amber-100 dark:bg-amber-950' },
                { title: 'بنطلون كارجو', price: '780 ج.م', tone: 'bg-slate-100 dark:bg-slate-800' },
              ].map((prod) => (
                <div
                  key={prod.title}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 p-2.5 space-y-2"
                >
                  <div className={`h-20 rounded-xl ${prod.tone} flex items-center justify-center`}>
                    <ShoppingBag className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {prod.title}
                  </p>
                  <p className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    {prod.price}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
