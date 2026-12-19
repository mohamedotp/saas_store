'use client';

import { useState } from 'react';
import { Plus, Megaphone, MousePointerClick, Eye, TrendingUp } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function AdminAdsPage() {
  const { ads, addAd, toggleAd } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    advertiser: '',
    placement: 'بانر لوحة تحكم التاجر',
    budget: '5000',
    active: true,
  });

  const totalImpressions = ads.reduce((s, a) => s + a.impressions, 0);
  const totalClicks = ads.reduce((s, a) => s + a.clicks, 0);
  const totalRevenue = ads.reduce((s, a) => s + a.revenue, 0);
  const avgCtr = totalImpressions ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.advertiser.trim()) return;
    addAd({
      title: form.title.trim(),
      advertiser: form.advertiser.trim(),
      placement: form.placement,
      budget: Number(form.budget) || 0,
      active: form.active,
    });
    setModalOpen(false);
    setForm({
      title: '',
      advertiser: '',
      placement: 'بانر لوحة تحكم التاجر',
      budget: '5000',
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            إدارة الحملات الإعلانية
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            مواضع الإعلانات، الميزانيات، الظهور والنقرات، وتقارير العائد (CTR & Revenue)
          </p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" />
          إضافة حملة إعلانية
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي الظهور (Impressions)</span>
            <Eye className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">{totalImpressions.toLocaleString('en-US')}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي النقرات (Clicks)</span>
            <MousePointerClick className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold">{totalClicks.toLocaleString('en-US')}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">معدل النقر (CTR)</span>
            <Megaphone className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold">{avgCtr}%</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إيرادات الإعلانات</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600">
            {totalRevenue.toLocaleString('en-US')} ج.م
          </p>
        </Card>
      </div>

      {/* Campaigns Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">الحملة والمعلن</th>
                <th className="py-3.5 px-4 font-bold">الموضع</th>
                <th className="py-3.5 px-4 font-bold">الميزانية</th>
                <th className="py-3.5 px-4 font-bold">الظهور / النقرات</th>
                <th className="py-3.5 px-4 font-bold">CTR</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
                <th className="py-3.5 px-4 font-bold">التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ads.map((ad) => {
                const ctr = ad.impressions
                  ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                  : '0.00';
                return (
                  <tr key={ad.id}>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 dark:text-white">{ad.title}</p>
                      <p className="text-[11px] text-slate-500">{ad.advertiser}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs">{ad.placement}</td>
                    <td className="py-3.5 px-4 font-bold">{ad.budget.toLocaleString('en-US')} ج.م</td>
                    <td className="py-3.5 px-4 text-xs">
                      {ad.impressions.toLocaleString('en-US')} / {ad.clicks.toLocaleString('en-US')}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-indigo-600">{ctr}%</td>
                    <td className="py-3.5 px-4">
                      <Badge tone={ad.active ? 'emerald' : 'slate'}>
                        {ad.active ? 'نشطة' : 'معطلة'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <Button
                        variant={ad.active ? 'outline' : 'primary'}
                        size="sm"
                        onClick={() => toggleAd(ad.id)}
                      >
                        {ad.active ? 'إيقاف' : 'تفعيل'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="إضافة حملة إعلانية جديدة"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">اسم الحملة *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">اسم المعلن *</label>
            <input
              type="text"
              required
              value={form.advertiser}
              onChange={(e) => setForm({ ...form, advertiser: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">موضع الإعلان</label>
            <select
              value={form.placement}
              onChange={(e) => setForm({ ...form, placement: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option>بانر لوحة تحكم التاجر</option>
              <option>صفحة المدفوعات والشحن</option>
              <option>معرض القوالب</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">الميزانية (ج.م)</label>
            <input
              type="number"
              min="500"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary">
              إطلاق الحملة
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
