'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Wand2, ArrowLeft, Store, Palette, Eye, CheckCircle2 } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const STORE_CATEGORIES = [
  { id: 'fashion', label: 'أزياء وموضة' },
  { id: 'electronics', label: 'إلكترونيات' },
  { id: 'beauty', label: 'تجميل وعناية' },
  { id: 'furniture', label: 'أثاث ومفروشات' },
  { id: 'food', label: 'مأكولات ومطاعم' },
];

export default function BuilderWizardPage() {
  const router = useRouter();
  const { createStoreFromWizard } = useMerchant();
  const [form, setForm] = useState({
    name: '',
    category: 'fashion',
    description: '',
    subdomain: '',
    logoText: 'م',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.subdomain.trim()) {
      setError('يرجى إدخال اسم المتجر والنطاق الفرعي.');
      return;
    }
    const catObj = STORE_CATEGORIES.find((c) => c.id === form.category);
    createStoreFromWizard({
      ...form,
      categoryLabel: catObj?.label || form.category,
    });
    router.push('/dashboard/builder/themes');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            معالج إنشاء وتخصيص المتجر
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            أنشئ متجراً جديداً في خطوات بسيطة أو انتقل مباشرة إلى معرض القوالب والمحرر المرئي
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button href="/dashboard/builder/themes" variant="outline" size="sm">
            <Palette className="w-4 h-4" />
            معرض القوالب
          </Button>
          <Button href="/dashboard/builder/editor" variant="primary" size="sm">
            <Wand2 className="w-4 h-4" />
            المحرر المرئي
          </Button>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { step: '1', title: 'بيانات المتجر', href: '/dashboard/builder', active: true },
          { step: '2', title: 'اختيار القالب', href: '/dashboard/builder/themes', active: false },
          { step: '3', title: 'تخصيص الأقسام', href: '/dashboard/builder/editor', active: false },
        ].map((s) => (
          <Link
            key={s.step}
            href={s.href}
            className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-colors ${
              s.active
                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              {s.step}
            </span>
            <span className="text-xs sm:text-sm font-bold">{s.title}</span>
          </Link>
        ))}
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">{error}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">اسم المتجر *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="مثال: متجر الواحة"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">نشاط المتجر</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {STORE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">النطاق الفرعي (Subdomain) *</label>
              <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden" dir="ltr">
                <input
                  type="text"
                  value={form.subdomain}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                    })
                  }
                  placeholder="alwaha-store"
                  className="flex-1 px-3 py-2.5 bg-transparent text-sm focus:outline-none"
                />
                <span className="px-3 py-2.5 text-xs text-slate-500 bg-slate-100 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700">
                  .rawaj.eg
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">شعار المتجر (حرف أو رمز)</label>
              <input
                type="text"
                maxLength={2}
                value={form.logoText}
                onChange={(e) => setForm({ ...form, logoText: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">وصف مختصر للمتجر</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="اكتب نبذة عن منتجاتك وما يميز متجرك..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>يمكنك تعديل كل هذه البيانات لاحقاً</span>
            </div>
            <div className="flex items-center gap-2">
              <Button href="/dashboard/builder/preview" variant="outline" size="md">
                <Eye className="w-4 h-4" />
                معاينة المتجر الحالي
              </Button>
              <Button type="submit" variant="primary" size="md">
                <Store className="w-4 h-4" />
                حفظ والانتقال للقوالب
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}
