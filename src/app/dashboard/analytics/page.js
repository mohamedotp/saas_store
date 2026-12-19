'use client';

import { useMemo, useState } from 'react';
import { TrendingUp, Users, ShoppingBag, Award } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export default function AnalyticsPage() {
  const { products, orders, customers, activeStore } = useMerchant();
  const [period, setPeriod] = useState('6m');

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.total || 0), 0),
    [orders]
  );

  const avgOrderValue = useMemo(
    () => (orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0),
    [orders.length, totalRevenue]
  );

  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === 'delivered').length,
    [orders]
  );

  const completionRate = useMemo(
    () => (orders.length > 0 ? Math.round((completedOrders / orders.length) * 100) : 0),
    [completedOrders, orders.length]
  );

  const monthlySeries = useMemo(() => {
    const monthsCount = period === '3m' ? 3 : period === '1y' ? 12 : 6;
    const now = new Date();
    const buckets = [];
    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      buckets.push({
        key,
        month: ARABIC_MONTHS[d.getMonth()],
        revenue: 0,
        orders: 0,
      });
    }

    orders.forEach((o) => {
      const key = (o.date || '').slice(0, 7);
      const bucket = buckets.find((b) => b.key === key);
      if (bucket) {
        bucket.revenue += Number(o.total || 0);
        bucket.orders += 1;
      }
    });

    return buckets;
  }, [orders, period]);

  const maxRev = Math.max(...monthlySeries.map((m) => m.revenue), 1);

  const productStats = useMemo(() => {
    return products.map((p) => {
      let sold = 0;
      let rev = 0;
      orders.forEach((o) => {
        (o.items || []).forEach((it) => {
          if (it.name === p.name) {
            sold += Number(it.qty || 1);
            rev += Number(it.price || 0) * Number(it.qty || 1);
          }
        });
      });
      return {
        ...p,
        realSold: sold || p.soldCount || 0,
        realRevenue: rev || (p.soldCount || 0) * p.price,
      };
    });
  }, [products, orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            التحليلات والتقارير
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            إحصائيات المبيعات والطلبات والعملاء الفعلية لمتجر {activeStore.name}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {[
            { id: '3m', label: '3 شهور' },
            { id: '6m', label: '6 شهور' },
            { id: '1y', label: 'سنة كاملة' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                period === opt.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي الإيرادات</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white">
            {totalRevenue.toLocaleString('en-US')} ج.م
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            من {orders.length} طلب مسجل
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">متوسط قيمة الطلب</span>
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white">
            {avgOrderValue.toLocaleString('en-US')} ج.م
          </p>
          <p className="text-[11px] text-slate-500 font-semibold mt-1">
            {completedOrders} طلب تم تسليمه
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي العملاء</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white">
            {customers.length} عميل
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            عملاء مسجلين بالمتجر
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">نسبة إتمام التسليم</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white">
            {completionRate}%
          </p>
          <p className="text-[11px] text-slate-500 font-semibold mt-1">
            من إجمالي الطلبات
          </p>
        </Card>
      </div>

      {/* Revenue & Orders Chart */}
      <Card className="p-6">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-6">
          تطور الإيرادات الشهرية (ج.م)
        </h2>
        <div className="h-60 flex items-end justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          {monthlySeries.map((item) => {
            const pct = item.revenue > 0 ? Math.max(8, Math.round((item.revenue / maxRev) * 100)) : 2;
            return (
              <div
                key={item.key}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
              >
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {item.revenue.toLocaleString('en-US')}
                </span>
                <div className="w-full max-w-[56px] bg-slate-100 dark:bg-slate-800 rounded-t-xl h-44 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-xl transition-all duration-500"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {item.month} ({item.orders})
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Product Performance */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            أداء المنتجات
          </h2>
        </div>
        {productStats.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            لا توجد منتجات مضافة في المتجر بعد.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                  <th className="py-3 px-4 font-bold">المنتج</th>
                  <th className="py-3 px-4 font-bold">المبيعات (قطعة)</th>
                  <th className="py-3 px-4 font-bold">الإيراد المقدر</th>
                  <th className="py-3 px-4 font-bold">المخزون المتبقي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {productStats.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{p.name}</td>
                    <td className="py-3 px-4 font-semibold">{p.realSold}</td>
                    <td className="py-3 px-4 font-extrabold text-emerald-600">
                      {p.realRevenue.toLocaleString('en-US')} ج.م
                    </td>
                    <td className="py-3 px-4">{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
