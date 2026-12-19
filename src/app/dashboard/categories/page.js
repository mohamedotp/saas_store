'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, FolderTree, Upload } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export default function CategoriesPage() {
  const { categories, addCategory, updateCategory, deleteCategory } = useMerchant();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1483985988635-f6777144b041?w=400&q=80',
    status: 'active',
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: '',
      description: '',
      image: 'https://images.unsplash.com/photo-1483985988635-f6777144b041?w=400&q=80',
      status: 'active',
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description || '',
      image: cat.image || '',
      status: cat.status || 'active',
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateCategory(editingId, form);
    } else {
      addCategory(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">التصنيفات</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            تنظيم أقسام المتجر وصور الفئات لتسهيل تصفح العملاء
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          إضافة تصنيف جديد
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => (
          <Card key={cat.id} hover className="overflow-hidden flex flex-col justify-between">
            <div>
              <div className="h-36 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FolderTree className="w-8 h-8 text-slate-400" />
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <Badge tone={cat.status === 'active' ? 'emerald' : 'slate'}>
                    {cat.status === 'active' ? 'نشط' : 'مخفي'}
                  </Badge>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                {cat.productCount || 0} منتج
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">اسم التصنيف *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">الوصف</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">صورة التصنيف</label>
            <div className="flex flex-wrap items-center gap-3">
              {form.image && (
                <img
                  src={form.image}
                  alt="معاينة"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-emerald-500/60 bg-emerald-50/50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>اختر من الجهاز</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">الحالة</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="active">نشط</option>
              <option value="hidden">مخفي</option>
            </select>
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
