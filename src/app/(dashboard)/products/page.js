'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
  Package,
  Plus,
  Search,
  Filter,
  Layers,
  Tag,
  Boxes,
  Loader2,
  Trash2,
  AlertCircle,
  Shirt,
  Home,
  CheckCircle2
} from 'lucide-react';

export default function ProductsPage() {
  const { user, hasPermission } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [error, setError] = useState('');

  // Category creation modal
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (search) query.append('search', search);
      if (selectedCategory) query.append('categoryId', selectedCategory);
      if (selectedBrand) query.append('brandId', selectedBrand);

      const res = await fetch(`/api/products?${query.toString()}`);
      const json = await res.json();
      if (json.success) {
        setProducts(json.data.products);
      } else {
        setError(json.error?.message || 'تعذر تحميل المنتجات');
      }
    } catch (err) {
      console.error('Fetch products error:', err);
      setError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const [catRes, brandRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/brands'),
      ]);
      const catJson = await catRes.json();
      const brandJson = await brandRes.json();

      if (catJson.success) setCategories(catJson.data);
      if (brandJson.success) setBrands(brandJson.data);
    } catch (err) {
      console.error('Fetch filters error:', err);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedBrand]);

  const handleArchive = async (id) => {
    if (!confirm('هل أنت تأكد من أرشفة هذا المنتج؟')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        fetchProducts();
      } else {
        alert(json.error?.message || 'تعذر الأرشفة');
      }
    } catch (err) {
      console.error('Archive error:', err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setCreatingCategory(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName }),
      });
      const json = await res.json();
      if (json.success) {
        setShowCategoryModal(false);
        setNewCategoryName('');
        fetchFilters();
      } else {
        alert(json.error?.message || 'تعذر إضافة الفئة');
      }
    } catch (err) {
      console.error('Create category error:', err);
    } finally {
      setCreatingCategory(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold text-white">كتالوج المنتجات والأصناف</h1>
            {user?.tenant?.type === 'CLOTHING' ? (
              <span className="inline-flex items-center gap-1 text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2.5 py-0.5 rounded-full font-medium">
                <Shirt className="w-3.5 h-3.5" /> ملابس
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-medium">
                <Home className="w-3.5 h-3.5" /> مفروشات
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400">إدارة الكتالوج وتعديل المقاسات والألوان والأسعار</p>
        </div>

        <div className="flex items-center gap-3">
          {hasPermission('CREATE', 'products') && (
            <button
              onClick={() => setShowCategoryModal(true)}
              className="bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-700 flex items-center gap-2 transition-all"
            >
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>إضافة فئة تصنيف</span>
            </button>
          )}

          {hasPermission('CREATE', 'products') && (
            <Link
              href="/products/new"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة منتج جديد</span>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-900/80 border border-gray-800 p-4 rounded-2xl">
        <div className="relative">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم المنتج، الباركود، أو الـ SKU..."
            className="w-full bg-gray-950 border border-gray-800 rounded-xl pr-10 pl-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="">جميع الفئات والتصنيفات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c._count?.products || 0})
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="">جميع الماركات والعلامات</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b._count?.products || 0})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex justify-center items-center gap-3 text-xs text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
            <span>جاري تحميل قائمة المنتجات...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs text-gray-300">
              <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">اسم المنتج</th>
                  <th className="py-3.5 px-4 font-semibold">الفئة والماركة</th>
                  <th className="py-3.5 px-4 font-semibold">الموديلات والأنواع</th>
                  <th className="py-3.5 px-4 font-semibold">سعر البيع</th>
                  <th className="py-3.5 px-4 font-semibold">إجمالي المخزون</th>
                  <th className="py-3.5 px-4 font-semibold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500">
                      لا توجد منتجات مضافة تطابق البحث الحالي.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const totalStock = p.variants.reduce(
                      (acc, v) => acc + (v.inventory?.[0]?.quantity ? parseFloat(v.inventory[0].quantity) : 0),
                      0
                    );
                    const minPrice = Math.min(...p.variants.map((v) => parseFloat(v.sellingPrice)));
                    const maxPrice = Math.max(...p.variants.map((v) => parseFloat(v.sellingPrice)));

                    return (
                      <tr key={p.id} className="hover:bg-gray-800/30 transition-all">
                        <td className="py-4 px-4 font-medium text-white">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center text-indigo-400 font-bold shrink-0">
                              <Package className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-white text-xs">{p.name}</p>
                              <p className="text-[10px] text-gray-500">{p.unit}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-1">
                            {p.category && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded w-fit">
                                {p.category.name}
                              </span>
                            )}
                            {p.brand && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-gray-400 bg-gray-800 px-2 py-0.5 rounded w-fit">
                                {p.brand.name}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {p.variants.map((v) => (
                              <span
                                key={v.id}
                                className="text-[10px] bg-gray-950 border border-gray-800 text-gray-300 px-2 py-0.5 rounded font-mono"
                              >
                                {v.color || v.size || v.sku}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="py-4 px-4 font-bold text-emerald-400">
                          {minPrice === maxPrice
                            ? `${minPrice.toFixed(2)} ج.م`
                            : `${minPrice.toFixed(2)} - ${maxPrice.toFixed(2)} ج.م`}
                        </td>

                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              totalStock > 5
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : totalStock > 0
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}
                          >
                            <Boxes className="w-3 h-3" />
                            <span>{totalStock} {p.unit}</span>
                          </span>
                        </td>

                        <td className="py-4 px-4">
                          {hasPermission('DELETE', 'products') && (
                            <button
                              onClick={() => handleArchive(p.id)}
                              title="أرشفة المنتج"
                              className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE CATEGORY MODAL */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-white">إضافة فئة تصنيف جديدة</h2>
            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">اسم الفئة</label>
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="مثال: قمصان رجالي / ملايات سرير"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={creatingCategory}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  {creatingCategory ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>حفظ الفئة</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
