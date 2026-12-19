'use client';

import { useState } from 'react';
import { Plus, Trash2, Percent, ToggleLeft, ToggleRight } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export default function DiscountsPage() {
  const { discounts, addDiscount, toggleDiscount, deleteDiscount } = useMerchant();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    type: 'percentage',
    value: '10',
    minOrder: '300',
    usageLimit: '100',
    expiresAt: '2027-03-01',
    active: true,
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    addDiscount({
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      minOrder: Number(form.minOrder) || 0,
      usageLimit: Number(form.usageLimit) || 50,
      expiresAt: form.expiresAt,
      active: form.active,
    });
    setModalOpen(false);
    setForm({
      code: '',
      type: 'percentage',
      value: '10',
      minOrder: '300',
      usageLimit: '100',
      expiresAt: '2027-03-01',
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">أكواد الخصم</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            إنشاء وإدارة كوبونات الخصم المئوية والثابتة وحدود الاستخدام
          </p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" />
          إنشاء كود خصم
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">الكود</th>
                <th className="py-3.5 px-4 font-bold">قيمة الخصم</th>
                <th className="py-3.5 px-4 font-bold">الحد الأدنى للطلب</th>
                <th className="py-3.5 px-4 font-bold">الاستخدام</th>
                <th className="py-3.5 px-4 font-bold">تاريخ الانتهاء</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
                <th className="py-3.5 px-4 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {discounts.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono text-xs">
                      <Percent className="w-3.5 h-3.5 text-emerald-600" />
                      {d.code}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600">
                    {d.type === 'percentage' ? `${d.value}%` : `${d.value} ج.م`}
                  </td>
                  <td className="py-3.5 px-4">{d.minOrder} ج.م</td>
                  <td className="py-3.5 px-4">
                    {d.usageCount} / {d.usageLimit}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{d.expiresAt}</td>
                  <td className="py-3.5 px-4">
                    <Badge tone={d.active ? 'emerald' : 'slate'}>
                      {d.active ? 'نشط' : 'متوقف'}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleDiscount(d.id)}
                        title={d.active ? 'إيقاف الكود' : 'تفعيل الكود'}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 cursor-pointer"
                      >
                        {d.active ? (
                          <ToggleRight className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-5 h-5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteDiscount(d.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 cursor-pointer"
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
        title="إنشاء كود خصم جديد"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">كود الخصم *</label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="EID25"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">نوع الخصم</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="percentage">نسبة مئوية (%)</option>
                <option value="fixed">مبلغ ثابت (ج.م)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">القيمة *</label>
              <input
                type="number"
                required
                min="1"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">الحد الأدنى (ج.م)</label>
              <input
                type="number"
                min="0"
                value={form.minOrder}
                onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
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
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary">
              إنشاء الكود
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
