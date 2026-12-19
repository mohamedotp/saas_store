'use client';

import { Users, Store, Crown, TrendingUp, UserPlus, Activity } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const MONTHLY_MRR_SERIES = [
  { month: 'يوليو', amount: 42000 },
  { month: 'أغسطس', amount: 54500 },
  { month: 'سبتمبر', amount: 61200 },
  { month: 'أكتوبر', amount: 78900 },
  { month: 'نوفمبر', amount: 94400 },
  { month: 'ديسمبر', amount: 112800 },
];

export default function AdminOverviewPage() {
  const { merchants, stores, subscriptions } = useAdmin();

  const activeStores = stores.filter((s) => s.status === 'active').length;
  const activeSubs = subscriptions.filter((s) => s.status === 'active');
  const mrr = activeSubs.reduce((sum, s) => sum + s.amount, 0) + 111003;
  const maxChart = Math.max(...MONTHLY_MRR_SERIES.map((m) => m.amount));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          نظرة عامة على المنصة
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          مؤشرات الأداء التنفيذية لمنصة رَوَاج للتجارة الإلكترونية
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي التجار</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">{merchants.length + 512}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">+28 تاجر هذا الشهر</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">المتاجر النشطة</span>
            <Store className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">{activeStores + 480}</p>
          <p className="text-[11px] text-slate-500 mt-1">من أصل {stores.length + 510} متجر مسجل</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي الاشتراكات المدفوعة</span>
            <Crown className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">{activeSubs.length + 314}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">نسبة التحويل 64%</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">الإيراد الشهري المتكرر (MRR)</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {mrr.toLocaleString('en-US')} <span className="text-xs">ج.م</span>
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">+19.5% عن الشهر الماضي</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">معدل التسرب (Churn Rate)</span>
            <Activity className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold">2.4%</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">انخفاض 0.6% عن الشهر السابق</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">التسجيلات الجديدة (آخر 7 أيام)</span>
            <UserPlus className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">46</p>
          <p className="text-[11px] text-slate-500 mt-1">متوسط 6.5 متجر يومياً</p>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              نمو إيرادات المنصة الشهرية (ج.م)
            </h2>
            <p className="text-xs text-slate-500">إجمالي عوائد الاشتراكات والخدمات</p>
          </div>
          <Badge tone="blue">آخر 6 شهور</Badge>
        </div>

        <div className="h-56 flex items-end justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
          {MONTHLY_MRR_SERIES.map((item) => {
            const pct = Math.round((item.amount / maxChart) * 100);
            return (
              <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {item.amount.toLocaleString('en-US')}
                </span>
                <div className="w-full max-w-[54px] bg-slate-100 dark:bg-slate-800 rounded-t-xl h-40 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-gradient-to-t from-indigo-600 to-violet-500 rounded-t-xl"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500">{item.month}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
