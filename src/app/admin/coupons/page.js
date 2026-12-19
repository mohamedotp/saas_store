'use client';

import { useState } from 'react';
import { Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function AdminCouponsPage() {
  const { coupons, addCoupon, toggleCoupon, deleteCoupon } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    discountType: 'percentage',
    amount: '25',
    usageLimit: '100',
    expiresAt: '2027-03-01',
    active: true,
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    addCoupon({
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType,
      amount: Number(form.amount) || 0,
      usageLimit: Number(form.usageLimit) || 50,
      expiresAt: form.expiresAt,
      active: form.active,
    });
    setModalOpen(false);
    setForm({
      code: '',
      discountType: 'percentage',
      amount: '25',
      usageLimit: '100',
      expiresAt: '2027-03-01',
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            كوبونات اشتراكات المنصة
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            أكواد خصم على باقات الاشتراك للتجار الجدد والحملات التسويقية
          </p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" />
          إنشاء كوبون جديد
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">الكود</th>
                <th className="py-3.5 px-4 font-bold">الخصم</th>
                <th className="py-3.5 px-4 font-bold">الاستخدام</th>
                <th className="py-3.5 px-4 font-bold">تاريخ الانتهاء</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
                <th className="py-3.5 px-4 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5 px-4 font-mono font-extrabold">{c.code}</td>
                  <td className="py-3.5 px-4 font-bold text-indigo-600">
                    {c.discountType === 'percentage' ? `${c.amount}%` : `${c.amount} ج.م`}
                  </td>
                  <td className="py-3.5 px-4">
                    {c.usageCount} / {c.usageLimit}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{c.expiresAt}</td>
                  <td className="py-3.5 px-4">
                    <Badge tone={c.active ? 'emerald' : 'slate'}>
                      {c.active ? 'نشط' : 'متوقف'}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleCoupon(c.id)}
                        className="p-1.5 cursor-pointer"
                      >
                        {c.active ? (
                          <ToggleRight className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCoupon(c.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="إنشاء كوبون خصم للمنصة"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">الكود *</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="LAUNCH30"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">النوع</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="percentage">نسبة (%)</option>
                <option value="fixed">مبلغ (ج.م)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">القيمة *</label>
              <input
                type="number"
                required
                min="1"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">حد الاستخدام</label>
              <input
                type="number"
                min="1"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">تاريخ الانتهاء</label>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary">
              إنشاء الكوبون
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
