import { ShieldCheck, Layers } from 'lucide-react';
import { PRICING_COMPARISON_ROWS, PRICING_PLANS, FAQS } from '@/lib/marketing-data';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Accordion } from '@/components/ui/Accordion';
import { PricingSection } from '@/components/marketing/PricingSection';

export const metadata = {
  title: 'الأسعار والباقات | منصة رَوَاج للتجارة الإلكترونية',
  description:
    'اختر الباقة المناسبة لمتجرك الإلكتروني: الباقة المجانية 0 ج.م، البداية 299 ج.م، الاحترافية 499 ج.م، أو باقة الأعمال 999 ج.م شهرياً.',
};

export default function PricingPage() {
  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <Badge tone="emerald">خطط شفافة بالجنيه المصري</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white">
            باقات مصممة لكل مرحلة من مراحل نمو متجرك
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            ابدأ مجاناً بدون بطاقة بنكية، ولا توجد أي عمولات على المبيعات في جميع الباقات.
          </p>
        </div>

        {/* Pricing Cards with Billing Toggle & Limits */}
        <PricingSection showLimitsDetails />

        {/* Plan Limits Explanation */}
        <div className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <Badge tone="blue">توضيح حدود الباقات</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              ماذا تعني حدود كل باقة؟
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              نوضح لك الحدود التشغيلية لكل خطة بشفافية لتختار الأنسب لحجم مبيعاتك.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRICING_PLANS.map((plan) => (
              <Card key={plan.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-slate-900 dark:text-white">
                    باقة {plan.name}
                  </h3>
                  <Layers className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between">
                    <span>الحد الأقصى للمنتجات:</span>
                    <strong className="text-slate-900 dark:text-white">{plan.limits.products}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>الطلبات الشهرية:</span>
                    <strong className="text-slate-900 dark:text-white">{plan.limits.orders}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>فريق العمل:</span>
                    <strong className="text-slate-900 dark:text-white">{plan.limits.staff}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>مساحة الصور:</span>
                    <strong className="text-slate-900 dark:text-white">{plan.limits.storage}</strong>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              مقارنة تفصيلية للمميزات
            </h2>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
                    <th className="py-4 px-5 font-extrabold text-slate-900 dark:text-white">
                      الميزة
                    </th>
                    <th className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">
                      المجانية (0 ج.م)
                    </th>
                    <th className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">
                      البداية (299 ج.م)
                    </th>
                    <th className="py-4 px-4 font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-500/10">
                      الاحترافية (499 ج.م)
                    </th>
                    <th className="py-4 px-4 font-bold text-slate-700 dark:text-slate-300">
                      الأعمال (999 ج.م)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {PRICING_COMPARISON_ROWS.map((row) => (
                    <tr
                      key={row.label}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white">
                        {row.label}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{row.free}</td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                        {row.starter}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-500/5">
                        {row.pro}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                        {row.business}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>يمكنك الترقية أو التبديل بين الباقات في أي وقت بدون أي رسوم إضافية.</span>
          </div>
        </div>

        {/* Pricing FAQ */}
        <div className="mt-20 max-w-4xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              أسئلة شائعة حول الأسعار والاشتراكات
            </h2>
          </div>
          <Accordion items={FAQS.filter((f) => f.category === 'pricing' || f.category === 'getting-started')} />
        </div>
      </div>
    </div>
  );
}
