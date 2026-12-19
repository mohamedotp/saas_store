'use client';

import { useState } from 'react';
import { Crown, CheckCircle2, FileText, Download } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { PRICING_PLANS } from '@/lib/marketing-data';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function SubscriptionPage() {
  const { activeStore, planKey, changePlan } = useMerchant();
  const [notice, setNotice] = useState('');

  const currentPlan =
    PRICING_PLANS.find((p) => p.id.toUpperCase() === planKey) || PRICING_PLANS[0];

  const billingHistory =
    currentPlan.monthlyPrice > 0
      ? [
          {
            id: `INV-${activeStore.id?.slice(0, 6).toUpperCase() || '001'}`,
            date: new Date().toISOString().slice(0, 10),
            plan: `باقة ${currentPlan.name}`,
            amount: currentPlan.monthlyPrice,
            status: 'نشطة',
          },
        ]
      : [];

  const handleChangePlan = async (plan) => {
    await changePlan(plan.id.toUpperCase());
    setNotice(`تم تحديث باقة المتجر في قاعدة البيانات إلى باقة ${plan.name} وفتح المميزات الخاصة بها.`);
    setTimeout(() => setNotice(''), 3500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          الاشتراك والفواتير
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          إدارة باقتك الحالية، الترقية أو التخفيض، وسجل الفواتير
        </p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notice}</span>
        </div>
      )}

      {/* Current Plan */}
      <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-l from-emerald-50/70 to-white dark:from-emerald-950/30 dark:to-slate-900">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                باقة {currentPlan.name}
              </h2>
              <Badge tone="emerald">نشطة</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              تاريخ التجديد القادم: {activeStore.renewalDate || '—'} • {currentPlan.monthlyPrice} ج.م / شهرياً
            </p>
          </div>
        </div>
      </Card>

      {/* Upgrade / Downgrade */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PRICING_PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlan.id;
          return (
            <Card key={plan.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {plan.name}
                </h3>
                <p className="text-2xl font-black text-emerald-600 mt-1">
                  {plan.monthlyPrice} <span className="text-xs font-bold">ج.م / شهر</span>
                </p>
                <p className="text-xs text-slate-500 mt-2">{plan.limits.products}</p>
              </div>
              <Button
                variant={isCurrent ? 'outline' : 'primary'}
                size="sm"
                disabled={isCurrent}
                onClick={() => handleChangePlan(plan)}
              >
                {isCurrent ? 'الباقة الحالية' : 'التحويل لهذه الباقة'}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Billing History & Invoices */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <FileText className="w-4 h-4 text-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            سجل المدفوعات والفواتير
          </h2>
        </div>

        {billingHistory.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            أنت حالياً على الباقة المجانية (0 ج.م). لا توجد فواتير مدفوعة مسجلة في قاعدة البيانات.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                  <th className="py-3 px-4 font-bold">رقم الفاتورة</th>
                  <th className="py-3 px-4 font-bold">التاريخ</th>
                  <th className="py-3 px-4 font-bold">الباقة</th>
                  <th className="py-3 px-4 font-bold">المبلغ</th>
                  <th className="py-3 px-4 font-bold">الحالة</th>
                  <th className="py-3 px-4 font-bold">تحميل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {billingHistory.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 px-4 font-bold">{inv.id}</td>
                    <td className="py-3 px-4 text-slate-500">{inv.date}</td>
                    <td className="py-3 px-4">{inv.plan}</td>
                    <td className="py-3 px-4 font-extrabold">{inv.amount} ج.م</td>
                    <td className="py-3 px-4">
                      <Badge tone="emerald">{inv.status}</Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => typeof window !== 'undefined' && window.print()}
                      >
                        <Download className="w-3.5 h-3.5" />
                        PDF
                      </Button>
                    </td>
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
