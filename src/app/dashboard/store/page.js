'use client';

import { useState } from 'react';
import { Store, CheckCircle2, Globe, Save } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

function StoreSettingsForm({ activeStore, updateActiveStore }) {
  const [form, setForm] = useState({
    name: activeStore.name || '',
    description: activeStore.description || '',
    logoText: activeStore.logoText || 'أ',
    logoColor: activeStore.logoColor || '#059669',
    phone: activeStore.phone || '',
    whatsapp: activeStore.whatsapp || '',
    email: activeStore.email || '',
    address: activeStore.address || '',
    status: activeStore.status || 'active',
    subdomain: activeStore.subdomain || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    await updateActiveStore(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">إعدادات المتجر</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            تحديث الهوية الأساسية وبيانات التواصل وحالة متجرك الإلكتروني
          </p>
        </div>
        <Badge tone={form.status === 'active' ? 'emerald' : 'amber'}>
          {form.status === 'active' ? 'المتجر نشط ويعمل' : 'وضع الصيانة'}
        </Badge>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2.5 text-sm text-emerald-700 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>تم حفظ إعدادات المتجر بنجاح!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Store className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              بيانات الهوية والوصف
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                اسم المتجر
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                حالة المتجر
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="active">نشط (متاح للعملاء)</option>
                <option value="maintenance">وضع الصيانة المؤقت</option>
              </select>
            </div>
          </div>

          {/* Logo & Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                حرف / رمز الشعار
              </label>
              <input
                type="text"
                maxLength={2}
                value={form.logoText}
                onChange={(e) => setForm({ ...form, logoText: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                لون الشعار
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.logoColor}
                  onChange={(e) => setForm({ ...form, logoColor: e.target.value })}
                  className="w-11 h-10 rounded-xl border border-slate-200 cursor-pointer"
                />
                <div
                  className="w-10 h-10 rounded-xl text-white font-extrabold flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: form.logoColor }}
                >
                  {form.logoText || 'م'}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              وصف المتجر
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
        </Card>

        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Globe className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              الرابط وبيانات التواصل
            </h2>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              رابط المتجر (Subdomain)
            </label>
            <div className="flex items-center rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" dir="ltr">
              <span className="px-3 text-xs text-slate-500 bg-slate-100 dark:bg-slate-900 py-2.5 border-r border-slate-200 dark:border-slate-700">
                https://
              </span>
              <input
                type="text"
                value={form.subdomain}
                onChange={(e) =>
                  setForm({ ...form, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })
                }
                className="flex-1 px-3 py-2.5 bg-transparent text-sm focus:outline-none"
              />
              <span className="px-3 text-xs text-slate-500 bg-slate-100 dark:bg-slate-900 py-2.5 border-l border-slate-200 dark:border-slate-700">
                .rawaj.eg
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                رقم الهاتف
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                رقم الواتساب
              </label>
              <input
                type="tel"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                العنوان
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
        </Card>

        <Button type="submit" variant="primary" size="lg">
          <Save className="w-4 h-4" />
          حفظ التغييرات
        </Button>
      </form>
    </div>
  );
}

export default function StoreSettingsPage() {
  const { activeStore, updateActiveStore } = useMerchant();
  return (
    <StoreSettingsForm
      key={activeStore.id}
      activeStore={activeStore}
      updateActiveStore={updateActiveStore}
    />
  );
}
