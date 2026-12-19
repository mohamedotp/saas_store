'use client';

import { TrendingUp, Users, Crown, Activity } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const PLATFORM_GROWTH = [
  { label: 'يوليو', merchants: 280, revenue: 42000 },
  { label: 'أغسطس', merchants: 325, revenue: 54500 },
  { label: 'سبتمبر', merchants: 370, revenue: 61200 },
  { label: 'أكتوبر', merchants: 420, revenue: 78900 },
  { label: 'نوفمبر', merchants: 472, revenue: 94400 },
  { label: 'ديسمبر', merchants: 517, revenue: 112800 },
];

export default function AdminAnalyticsPage() {
  const maxMerchants = Math.max(...PLATFORM_GROWTH.map((g) => g.merchants));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          تحليلات أداء المنصة
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          نمو المنصة، الاحتفاظ بالتجار، التحويل للاشتراكات، ونشاط المتاجر
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">نمو التجار (شهري)</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">+16.4%</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">517 تاجر مسجل</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">الاحتفاظ بالتجار (Retention)</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold">91.2%</p>
          <p className="text-[11px] text-slate-500 mt-1">بعد 90 يوم من التسجيل</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">التحويل للباقات المدفوعة</span>
            <Crown className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold">64.2%</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">من المجانية إلى المدفوعة</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">نشاط المتاجر اليومي</span>
            <Activity className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">84%</p>
          <p className="text-[11px] text-slate-500 mt-1">متاجر سجلت طلبات هذا الأسبوع</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-6">
          منحنى نمو التجار والإيرادات
        </h2>
        <div className="h-60 flex items-end justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
          {PLATFORM_GROWTH.map((g) => {
            const pct = Math.round((g.merchants / maxMerchants) * 100);
            return (
              <div key={g.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-bold text-indigo-600">{g.merchants} تاجر</span>
                <div className="w-full max-w-[54px] bg-slate-100 dark:bg-slate-800 rounded-t-xl h-40 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-gradient-to-t from-indigo-600 to-cyan-500 rounded-t-xl"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500">{g.label}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
