'use client';

import { useState } from 'react';
import { Settings, Database, CheckCircle2, Save } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function AdminSettingsPage() {
  const { settings, updateSettings, supabaseStatus } = useAdmin();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">إعدادات المنصة</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          الهوية العامة، الضرائب، البريد، الدعم الفني، وتكاملات الدفع وقاعدة البيانات
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>تم حفظ إعدادات المنصة بنجاح!</span>
        </div>
      )}

      {/* Supabase Connection Status Card */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              ربط قاعدة البيانات (Supabase)
            </h2>
            <p className="text-xs text-slate-500">
              متصل عبر <code className="font-mono">@/lib/supabase/client</code> و{' '}
              <code className="font-mono">admin-service.js</code>
            </p>
          </div>
        </div>
        <Badge tone={supabaseStatus.connected ? 'emerald' : 'amber'}>
          {supabaseStatus.connected ? 'متصل بنجاح' : 'جاهز (الوضع التجريبي)'}
        </Badge>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Settings className="w-4 h-4 text-indigo-600" />
            <h2 className="text-base font-extrabold">الهوية والعملة والضرائب</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">اسم المنصة</label>
              <input
                type="text"
                value={form.platformName}
                onChange={(e) => setForm({ ...form, platformName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">العملة الافتراضية</label>
              <input
                type="text"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.taxEnabled}
                onChange={(e) => setForm({ ...form, taxEnabled: e.target.checked })}
              />
              <span>تفعيل ضريبة القيمة المضافة على الاشتراكات</span>
            </label>
            <div>
              <label className="block text-xs font-bold mb-1">نسبة الضريبة (%)</label>
              <input
                type="number"
                value={form.taxRate}
                onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-extrabold pb-2 border-b border-slate-100 dark:border-slate-800">
            إعدادات البريد والدعم الفني
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">بريد الدعم</label>
              <input
                type="email"
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">واتساب الدعم</label>
              <input
                type="text"
                dir="ltr"
                value={form.supportWhatsapp}
                onChange={(e) => setForm({ ...form, supportWhatsapp: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">خادم SMTP</label>
              <input
                type="text"
                dir="ltr"
                value={form.smtpHost}
                onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">تكاملات الدفع (للاشتراكات)</h2>
            <Badge tone="amber">تكامل تجريبي (Demo)</Badge>
          </div>
          {[
            { key: 'paymobDemoEnabled', label: 'تفعيل Paymob (Demo)' },
            { key: 'vodafoneCashDemoEnabled', label: 'تفعيل فودافون كاش (Demo)' },
            { key: 'instapayDemoEnabled', label: 'تفعيل إنستاباي (Demo)' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </Card>

        <Button type="submit" variant="primary" size="lg">
          <Save className="w-4 h-4" />
          حفظ إعدادات المنصة
        </Button>
      </form>
    </div>
  );
}
