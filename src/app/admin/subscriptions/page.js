'use client';

import { useState } from 'react';
import { Crown, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { PRICING_PLANS } from '@/lib/marketing-data';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function AdminSubscriptionsPage() {
  const { subscriptions, subscriptionEvents } = useAdmin();
  const [filter, setFilter] = useState('all');

  const filteredSubs = subscriptions.filter((s) =>
    filter === 'all' ? true : s.status === filter
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          الاشتراكات والخطط
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          متابعة الباقات، الاشتراكات النشطة والمنتهية، التجديدات، وسجل الترقية والتخفيض
        </p>
      </div>

      {/* Plans Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PRICING_PLANS.map((plan) => (
          <Card key={plan.id} className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500">باقة {plan.name}</p>
              <p className="text-lg font-extrabold mt-0.5">{plan.monthlyPrice} ج.م / شهر</p>
            </div>
            <Crown className="w-5 h-5 text-indigo-600" />
          </Card>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'الكل' },
          { id: 'active', label: 'نشط' },
          { id: 'expired', label: 'منتهي' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              filter === tab.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Subscriptions Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">التاجر والمتجر</th>
                <th className="py-3.5 px-4 font-bold">الباقة</th>
                <th className="py-3.5 px-4 font-bold">القيمة</th>
                <th className="py-3.5 px-4 font-bold">تاريخ التجديد</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSubs.map((sub) => (
                <tr key={sub.id}>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{sub.merchantName}</p>
                    <p className="text-[11px] text-slate-500">{sub.storeName}</p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{sub.planName}</td>
                  <td className="py-3.5 px-4 font-extrabold text-indigo-600">
                    {sub.amount} ج.م / {sub.billingCycle}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{sub.renewalDate}</td>
                  <td className="py-3.5 px-4">
                    <Badge tone={sub.status === 'active' ? 'emerald' : 'amber'}>
                      {sub.status === 'active' ? 'نشط' : 'منتهي'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Upgrade & Downgrade History */}
      <Card className="p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          سجل الترقية والتخفيض (Upgrade / Downgrade)
        </h2>
        <div className="space-y-3">
          {subscriptionEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"
            >
              <div className="flex items-center gap-2.5">
                {ev.type === 'upgrade' ? (
                  <ArrowUpRight className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span>
                  <strong>{ev.merchantName}</strong> انتقل من {ev.fromPlan} إلى{' '}
                  <strong>{ev.toPlan}</strong>
                </span>
              </div>
              <span className="text-slate-400">{ev.date}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
