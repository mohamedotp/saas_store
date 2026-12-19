'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, Package, Lock, Upload } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';

const STATUS_LABELS = {
  active: { label: 'متاح', tone: 'emerald' },
  low_stock: { label: 'مخزون منخفض', tone: 'amber' },
  draft: { label: 'مسودة', tone: 'slate' },
};

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  categoryName: 'تيشيرتات وقمصان',
  price: '',
  compareAtPrice: '',
  stock: '',
  status: 'active',
  image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80',
  sizesText: 'M, L, XL',
  colorsText: 'أسود, أبيض',
};

export default function ProductsPage() {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    planConfig,
    isLimitReached,
  } = useMerchant();
  const limitReached = isLimitReached('products');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [products, search, statusFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_PRODUCT,
      categoryName: categories[0]?.name || 'عام',
    });
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditingId(prod.id);
    setForm({
      name: prod.name,
      sku: prod.sku || '',
      categoryName: prod.categoryName || '',
      price: String(prod.price),
      compareAtPrice: String(prod.compareAtPrice || ''),
      stock: String(prod.stock),
      status: prod.status,
      image: prod.image || '',
      sizesText: (prod.sizes || []).join(', '),
      colorsText: (prod.colors || []).join(', '),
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
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      categoryName: form.categoryName,
      price: Number(form.price) || 0,
      compareAtPrice: Number(form.compareAtPrice) || 0,
      stock: Number(form.stock) || 0,
      status: form.status,
      image: form.image.trim(),
      sizes: form.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: form.colorsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">المنتجات</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            إدارة كتالوج المتجر، الأسعار، المخزون، والمقاسات والألوان
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openAdd} disabled={limitReached}>
          <Plus className="w-4 h-4" />
          إضافة منتج جديد
        </Button>
      </div>

      {limitReached && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2 font-semibold">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              لقد وصلت للحد الأقصى للمنتجات في باقة {planConfig.name} ({planConfig.limits.products}{' '}
              منتج). قم بالترقية لإضافة منتجات أكثر.
            </span>
          </div>
          <Button href="/dashboard/subscription" variant="primary" size="sm">
            ترقية الباقة
          </Button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المنتج أو SKU..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'active', label: 'متاح' },
            { id: 'low_stock', label: 'مخزون منخفض' },
            { id: 'draft', label: 'مسودة' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="لا توجد منتجات مطابقة"
          description="أضف منتجاً جديداً أو غيّر فلاتر البحث."
          actionLabel="إضافة منتج"
          onAction={openAdd}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3.5 px-4 font-bold">المنتج</th>
                  <th className="py-3.5 px-4 font-bold">السعر</th>
                  <th className="py-3.5 px-4 font-bold">المخزون</th>
                  <th className="py-3.5 px-4 font-bold">المتغيرات</th>
                  <th className="py-3.5 px-4 font-bold">الحالة</th>
                  <th className="py-3.5 px-4 font-bold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((prod) => {
                  const meta = STATUS_LABELS[prod.status] || STATUS_LABELS.active;
                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-11 h-11 rounded-xl object-cover bg-slate-100 shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                              <Package className="w-5 h-5 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{prod.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {prod.sku} • {prod.categoryName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {prod.price} ج.م
                        </span>
                        {prod.compareAtPrice > prod.price && (
                          <span className="block text-[11px] text-slate-400 line-through">
                            {prod.compareAtPrice} ج.م
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold">{prod.stock} قطعة</td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        <div>المقاسات: {(prod.sizes || []).join('، ') || '—'}</div>
                        <div>الألوان: {(prod.colors || []).join('، ') || '—'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(prod)}
                            aria-label="تعديل"
                            className="p-2 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(prod.id)}
                            aria-label="حذف"
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'تعديل المنتج' : 'إضافة منتج جديد'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">اسم المنتج *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">رمز الصنف (SKU)</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="NW-105"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">السعر (ج.م) *</label>
              <input
                type="number"
                required
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">السعر قبل الخصم</label>
              <input
                type="number"
                min="0"
                value={form.compareAtPrice}
                onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">الكمية بالمخزون *</label>
              <input
                type="number"
                required
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">التصنيف</label>
              <select
                value={form.categoryName}
                onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">الحالة</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="active">متاح</option>
                <option value="low_stock">مخزون منخفض</option>
                <option value="draft">مسودة</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">المقاسات (مفصولة بفاصلة)</label>
              <input
                type="text"
                value={form.sizesText}
                onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                placeholder="M, L, XL"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">الألوان (مفصولة بفاصلة)</label>
              <input
                type="text"
                value={form.colorsText}
                onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                placeholder="أسود, أبيض"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">صورة المنتج</label>
            <div className="flex flex-wrap items-center gap-3">
              {form.image && (
                <img
                  src={form.image}
                  alt="معاينة المنتج"
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              )}
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-emerald-500/60 bg-emerald-50/50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer hover:bg-emerald-50">
                <Upload className="w-4 h-4" />
                <span>اختر صورة من جهازك</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={form.image.startsWith('data:') ? '' : form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="أو الصق رابط صورة..."
                className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary">
              {editingId ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
