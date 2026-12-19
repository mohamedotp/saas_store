'use client';

import { useState } from 'react';
import { Plus, Pencil, Globe, EyeOff } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function AdminTemplatesPage() {
  const { templates, addTemplate, updateTemplate, toggleTemplatePublish } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'أزياء وموضة',
    minPlan: 'المجانية',
    primaryColor: '#4f46e5',
    published: true,
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: '',
      category: 'أزياء وموضة',
      minPlan: 'المجانية',
      primaryColor: '#4f46e5',
      published: true,
    });
    setModalOpen(true);
  };

  const openEdit = (tpl) => {
    setEditingId(tpl.id);
    setForm({
      name: tpl.name,
      category: tpl.category,
      minPlan: tpl.minPlan,
      primaryColor: tpl.primaryColor,
      published: tpl.published,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateTemplate(editingId, form);
    } else {
      addTemplate(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            إدارة قوالب المنصة
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            إنشاء وتعديل قوالب المتاجر ونشرها أو إخفائها عن التجار
          </p>
        </div>
        <Button variant="primary" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          إضافة قالب جديد
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {templates.map((tpl) => (
          <Card key={tpl.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div
                className="h-24 rounded-2xl p-4 text-white flex items-end font-extrabold text-base mb-4"
                style={{ backgroundColor: tpl.primaryColor }}
              >
                {tpl.name}
              </div>
              <div className="flex items-center justify-between mb-1.5">
                <Badge tone="blue">{tpl.category}</Badge>
                <Badge tone={tpl.published ? 'emerald' : 'slate'}>
                  {tpl.published ? 'منشور' : 'مخفي'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                الباقة المطلوبة: <strong>{tpl.minPlan}</strong> • استخدام: {tpl.usageCount} متجر
              </p>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" onClick={() => openEdit(tpl)} className="flex-1">
                <Pencil className="w-3.5 h-3.5" />
                تعديل
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleTemplatePublish(tpl.id)}
                className="flex-1"
              >
                {tpl.published ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    إخفاء
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    نشر
                  </>
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'تعديل القالب' : 'إضافة قالب جديد'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">اسم القالب *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">الفئة</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option>أزياء وموضة</option>
              <option>إلكترونيات</option>
              <option>تجميل وعناية</option>
              <option>أثاث ومفروشات</option>
              <option>مأكولات ومطاعم</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">الباقة المطلوبة</label>
              <select
                value={form.minPlan}
                onChange={(e) => setForm({ ...form, minPlan: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option>المجانية</option>
                <option>البداية</option>
                <option>الاحترافية</option>
                <option>الأعمال</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">اللون الأساسي</label>
              <input
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary">
              حفظ
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
