'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingCart,
  Package,
  Users,
  ArrowLeft,
  Calendar,
  Wand2,
} from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const DATE_RANGES = [
  { id: '7d', label: 'آخر 7 أيام', factor: 0.35 },
  { id: '30d', label: 'آخر 30 يوم', factor: 1 },
  { id: '90d', label: 'آخر 3 شهور', factor: 2.8 },
];

const ORDER_STATUS_META = {
  pending: { label: 'قيد المراجعة', tone: 'amber' },
  confirmed: { label: 'تم التأكيد', tone: 'blue' },
  shipped: { label: 'تم الشحن', tone: 'emerald' },
  delivered: { label: 'تم التسليم', tone: 'emerald' },
};

const REVENUE_SERIES = {
  '7d': [
    { label: 'السبت', value: 4200 },
    { label: 'الأحد', value: 6100 },
    { label: 'الاثنين', value: 5400 },
    { label: 'الثلاثاء', value: 8900 },
    { label: 'الأربعاء', value: 7600 },
    { label: 'الخميس', value: 11200 },
    { label: 'الجمعة', value: 9800 },
  ],
  '30d': [
    { label: 'أسبوع 1', value: 28500 },
    { label: 'أسبوع 2', value: 34200 },
    { label: 'أسبوع 3', value: 39800 },
    { label: 'أسبوع 4', value: 48250 },
  ],
  '90d': [
    { label: 'أكتوبر', value: 112000 },
    { label: 'نوفمبر', value: 138500 },
    { label: 'ديسمبر', value: 150750 },
  ],
};

export default function DashboardOverviewPage() {
  const { activeStore, products, orders, customers, planConfig } = useMerchant();
  const [dateRange, setDateRange] = useState('30d');

  const activeRange = DATE_RANGES.find((r) => r.id === dateRange) || DATE_RANGES[1];
  const baseSales = useMemo(() => orders.reduce((sum, o) => sum + o.total, 0), [orders]);
  const totalSales = Math.round(baseSales * activeRange.factor);
  const totalOrdersCount = orders.length;

  const chartData = useMemo(() => {
    if (orders.length === 0) {
      return (REVENUE_SERIES[dateRange] || REVENUE_SERIES['30d']).map((d) => ({ ...d, value: 0 }));
    }
    return REVENUE_SERIES[dateRange] || REVENUE_SERIES['30d'];
  }, [orders.length, dateRange]);
  const maxChartVal = Math.max(...chartData.map((d) => d.value), 1);

  const bestSelling = useMemo(
    () => [...products].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0)).slice(0, 4),
    [products]
  );

  const statusBreakdown = useMemo(() => {
    const counts = { pending: 0, confirmed: 0, shipped: 0, delivered: 0 };
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status] += 1;
    });
    return counts;
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Header + Date Range Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            أهلاً بك، {activeStore.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            ملخص المبيعات والطلبات وأداء متجرك بالجنيه المصري •{' '}
            <span className="font-bold text-emerald-600">باقة {planConfig.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <Calendar className="w-4 h-4 text-slate-400 mr-2" />
            {DATE_RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setDateRange(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  dateRange === r.id
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Button href="/dashboard/builder/editor" variant="primary" size="sm">
            <Wand2 className="w-4 h-4" />
            تخصيص المتجر
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">إجمالي المبيعات</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {totalSales.toLocaleString('en-US')}{' '}
            <span className="text-xs font-bold text-emerald-600">ج.م</span>
          </p>
          <p className="text-[11px] text-emerald-600 mt-1.5 font-semibold">
            +18.4% مقارنة بالفترة السابقة
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">إجمالي الطلبات</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {totalOrdersCount} <span className="text-xs font-semibold text-slate-400">طلب</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1.5">
            {statusBreakdown.pending} طلبات بانتظار المراجعة
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">إجمالي المنتجات</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {products.length} <span className="text-xs font-semibold text-slate-400">منتج</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1.5">
            {products.filter((p) => p.stock <= 6).length} منتجات مخزونها منخفض
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">إجمالي العملاء</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {customers.length} <span className="text-xs font-semibold text-slate-400">عميل</span>
          </p>
          <p className="text-[11px] text-emerald-600 mt-1.5 font-semibold">
            معدل تكرار الشراء 32%
          </p>
        </Card>
      </div>

      {/* Revenue Chart + Order Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                مخطط الإيرادات
              </h2>
              <p className="text-xs text-slate-500">توزيع المبيعات خلال {activeRange.label}</p>
            </div>
            <Link
              href="/dashboard/analytics"
              className="text-xs font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
            >
              التحليلات التفصيلية
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-56 flex items-end justify-between gap-3 pt-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            {chartData.map((bar) => {
              const pct = Math.round((bar.value / maxChartVal) * 100);
              return (
                <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {bar.value.toLocaleString('en-US')}
                  </span>
                  <div className="w-full max-w-[48px] bg-slate-100 dark:bg-slate-800 rounded-t-xl h-40 flex items-end overflow-hidden">
                    <div
                      className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-xl transition-all duration-500"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">{bar.label}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-6 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              ملخص حالات الطلبات
            </h2>
            <p className="text-xs text-slate-500">توزيع الطلبات الحالية</p>
          </div>

          <div className="space-y-3">
            {Object.entries(ORDER_STATUS_META).map(([key, meta]) => {
              const count = statusBreakdown[key] || 0;
              const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">{meta.label}</span>
                    <span className="text-slate-900 dark:text-white font-bold">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <Button href="/dashboard/orders" variant="outline" size="sm" className="w-full">
            إدارة جميع الطلبات
          </Button>
        </Card>
      </div>

      {/* Recent Orders + Best Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              أحدث الطلبات
            </h2>
            <Link
              href="/dashboard/orders"
              className="text-xs font-bold text-emerald-600 hover:underline"
            >
              عرض الكل
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-xs">
                  <th className="py-3 px-4 font-bold">الطلب</th>
                  <th className="py-3 px-4 font-bold">العميل</th>
                  <th className="py-3 px-4 font-bold">الإجمالي</th>
                  <th className="py-3 px-4 font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.slice(0, 5).map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        {order.id}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {order.customerName}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        {order.total.toLocaleString('en-US')} ج.م
                      </td>
                      <td className="py-3 px-4">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              الأكثر مبيعاً
            </h2>
            <Link
              href="/dashboard/products"
              className="text-xs font-bold text-emerald-600 hover:underline"
            >
              إدارة المنتجات
            </Link>
          </div>
          <div className="space-y-3">
            {bestSelling.map((prod) => (
              <div
                key={prod.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {prod.name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    تم بيع {prod.soldCount} قطعة • متاح {prod.stock}
                  </p>
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-emerald-600 shrink-0">
                  {prod.price} ج.م
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
