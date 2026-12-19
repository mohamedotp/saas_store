'use client';

import { useState } from 'react';
import { Check, Sparkles, ArrowLeft, Info } from 'lucide-react';
import { PRICING_PLANS } from '@/lib/marketing-data';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export function PricingSection({ showLimitsDetails = false }) {
  const [billing, setBilling] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);

  return (
    <div>
      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-3 mb-10">
        <button
          type="button"
          onClick={() => setBilling('monthly')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            billing === 'monthly'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          الدفع الشهري
        </button>
        <button
          type="button"
          onClick={() => setBilling('yearly')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            billing === 'yearly'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          الدفع السنوي
          <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-500 text-white">
            وفر 20%
          </span>
        </button>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PRICING_PLANS.map((plan) => {
          const price = billing === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 ${
                plan.recommended
                  ? 'bg-slate-900 text-white dark:bg-slate-900 border-2 border-emerald-500 shadow-xl shadow-emerald-600/15 lg:-translate-y-2'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 shadow-sm'
              }`}
            >
              {plan.recommended && (
                <div className="absolute -top-3.5 right-6 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-md">
                  <Sparkles className="w-3.5 h-3.5" />
                  الباقة الموصى بها
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3
                    className={`text-lg font-extrabold ${
                      plan.recommended ? 'text-white' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <span
                    className={`text-xs font-semibold ${
                      plan.recommended ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    {plan.englishName}
                  </span>
                </div>

                <p
                  className={`text-xs leading-relaxed mb-6 min-h-[2.5rem] ${
                    plan.recommended ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {plan.description}
                </p>

                <div className="mb-6 pb-6 border-b border-slate-200/20 dark:border-slate-800">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-3xl sm:text-4xl font-extrabold ${
                        plan.recommended ? 'text-white' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {price}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        plan.recommended ? 'text-emerald-300' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      ج.م
                    </span>
                    <span
                      className={`text-xs ${
                        plan.recommended ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      / شهرياً
                    </span>
                  </div>
                  {billing === 'yearly' && price > 0 && (
                    <p className="text-[11px] text-emerald-400 mt-1">
                      تُدفع سنوياً ({(price * 12).toLocaleString('en-US')} ج.م / سنة)
                    </p>
                  )}
                </div>

                {showLimitsDetails && (
                  <div
                    className={`mb-5 p-3 rounded-2xl text-xs space-y-1.5 ${
                      plan.recommended
                        ? 'bg-slate-800/80 text-slate-200'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex justify-between">
                      <span className="opacity-75">المنتجات:</span>
                      <span className="font-bold">{plan.limits.products}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-75">الطلبات:</span>
                      <span className="font-bold">{plan.limits.orders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-75">الموظفون:</span>
                      <span className="font-bold">{plan.limits.staff}</span>
                    </div>
                  </div>
                )}

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          plan.recommended ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      />
                      <span
                        className={
                          plan.recommended ? 'text-slate-200' : 'text-slate-600 dark:text-slate-300'
                        }
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={plan.recommended ? 'primary' : 'outline'}
                size="md"
                onClick={() => setSelectedPlan({ ...plan, activePrice: price })}
                className="w-full"
              >
                {plan.ctaLabel}
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </div>
          );
        })}
      </div>

      {/* Plan Subscription Demo Modal */}
      <Modal
        open={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
        title={selectedPlan ? `البدء بباقة ${selectedPlan.name}` : ''}
        subtitle="إعداد متجرك الإلكتروني على منصة رَوَاج"
        maxWidth="max-w-md"
      >
        {selectedPlan && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  باقة {selectedPlan.name} ({billing === 'yearly' ? 'سنوي' : 'شهري'})
                </span>
                <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                  {selectedPlan.activePrice} ج.م / شهر
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{selectedPlan.description}</p>
            </div>

            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs text-amber-800 dark:text-amber-300">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                ملاحظة: بوابات الدفع الإلكتروني في الوضع التجريبي (Demo). يمكنك إنشاء حساب التاجر والدخول للوحة التحكم فوراً لتجربة المنصة.
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Button
                href={`/register?plan=${selectedPlan.id}&billing=${billing}`}
                variant="primary"
                className="flex-1"
              >
                متابعة إنشاء المتجر
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" onClick={() => setSelectedPlan(null)}>
                إلغاء
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
