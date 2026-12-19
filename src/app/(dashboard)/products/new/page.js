'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  ArrowRight,
  Plus,
  Trash2,
  Shirt,
  Home,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export default function NewProductPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Main Product fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [unit, setUnit] = useState('PIECE');

  // Variants list state
  const isClothing = user?.tenant?.type === 'CLOTHING';

  const [variants, setVariants] = useState([
    {
      sku: `${isClothing ? 'TSHIRT' : 'SHEET'}-${Date.now().toString().slice(-4)}-1`,
      barcode: '',
      costPrice: 100,
      sellingPrice: 150,
      discountPrice: 0,
      initialQuantity: 10,
      // Clothing fields
      size: isClothing ? 'M' : '',
      color: 'أسود',
      material: 'قطن 100%',
      gender: isClothing ? 'UNISEX' : '',
      season: isClothing ? 'ALL_SEASONS' : '',
      // Home Furnishing fields
      length: isClothing ? 0 : 200,
      width: isClothing ? 0 : 180,
      weight: isClothing ? 0 : 1.5,
    },
  ]);

  useEffect(() => {
    const fetchCatsAndBrands = async () => {
      try {
        const [cRes, bRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/brands'),
        ]);
        const cJson = await cRes.json();
        const bJson = await bRes.json();

        if (cJson.success) setCategories(cJson.data);
        if (bJson.success) setBrands(bJson.data);
      } catch (err) {
        console.error('Fetch errors:', err);
      }
    };
    fetchCatsAndBrands();
  }, []);

  const handleAddVariant = () => {
    const nextIndex = variants.length + 1;
    setVariants([
      ...variants,
      {
        sku: `${isClothing ? 'TSHIRT' : 'SHEET'}-${Date.now().toString().slice(-4)}-${nextIndex}`,
        barcode: '',
        costPrice: variants[0]?.costPrice || 100,
        sellingPrice: variants[0]?.sellingPrice || 150,
        discountPrice: 0,
        initialQuantity: 10,
        size: isClothing ? 'L' : '',
        color: 'أبيض',
        material: 'قطن 100%',
        gender: isClothing ? 'UNISEX' : '',
        season: isClothing ? 'ALL_SEASONS' : '',
        length: isClothing ? 0 : 200,
        width: isClothing ? 0 : 180,
        weight: isClothing ? 0 : 1.5,
      },
    ]);
  };

  const handleRemoveVariant = (index) => {
    if (variants.length === 1) return;
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Process numeric conversions
      const formattedVariants = variants.map((v) => ({
        sku: v.sku,
        barcode: v.barcode || undefined,
        costPrice: parseFloat(v.costPrice),
        sellingPrice: parseFloat(v.sellingPrice),
        discountPrice: v.discountPrice ? parseFloat(v.discountPrice) : undefined,
        initialQuantity: parseInt(v.initialQuantity || 0),
        size: v.size || undefined,
        color: v.color || undefined,
        material: v.material || undefined,
        gender: v.gender || undefined,
        season: v.season || undefined,
        length: v.length ? parseFloat(v.length) : undefined,
        width: v.width ? parseFloat(v.width) : undefined,
        weight: v.weight ? parseFloat(v.weight) : undefined,
      }));

      const payload = {
        name,
        description,
        categoryId: categoryId || undefined,
        brandId: brandId || undefined,
        unit,
        variants: formattedVariants,
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر حفظ المنتج');
      }

      router.push('/products');
    } catch (err) {
      console.error('Submit product error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/products"
            className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">إضافة منتج جديد للكتالوج</h1>
            <p className="text-xs text-gray-400">
              {isClothing ? 'إدخال بيانات ومقاسات وألوان الملابس' : 'إدخال أبعاد وأوزان ووحدات المفروشات والمنسوجات'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isClothing ? (
            <span className="inline-flex items-center gap-1 text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30 px-3 py-1 rounded-full font-medium">
              <Shirt className="w-4 h-4" /> وضع الملابس
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full font-medium">
              <Home className="w-4 h-4" /> وضع المفروشات
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Details */}
        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-3">
            <Package className="w-4 h-4 text-indigo-400" />
            <span>البيانات الأساسية للمنتج</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-300 mb-1">اسم المنتج الأصلي *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isClothing ? 'تيشيرت قطن بولو' : 'طقم ملاية سرير قطن 180×200'}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">الفئة / التصنيف</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">بدون تصنيف</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">الماركة / البراند</label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">بدون ماركة</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">وحدة القياس والبيع</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="PIECE">قطعة (Piece)</option>
                <option value="METER">متر (Meter)</option>
                <option value="ROLL">رول / ثوب (Roll)</option>
                <option value="SET">طقم (Set)</option>
                <option value="KG">كيلوجرام (Kg)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-300 mb-1">وصف المنتج</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="تفاصيل إضافية عن خامة المنتج، تعليمات الغسيل..."
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Variants Generator */}
        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>الموديلات والألوان والأسعار ({variants.length})</span>
            </h2>

            <button
              type="button"
              onClick={handleAddVariant}
              className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة موديل/لون آخر</span>
            </button>
          </div>

          <div className="space-y-4">
            {variants.map((v, index) => (
              <div key={index} className="bg-gray-950 border border-gray-800 rounded-xl p-4 space-y-3 relative">
                <div className="flex items-center justify-between border-b border-gray-800/60 pb-2">
                  <span className="text-xs font-bold text-indigo-400">موديل رقم #{index + 1}</span>
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(index)}
                      className="text-gray-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">الرمز SKU *</label>
                    <input
                      type="text"
                      required
                      value={v.sku}
                      onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">الباركود Barcode</label>
                    <input
                      type="text"
                      value={v.barcode || ''}
                      onChange={(e) => handleVariantChange(index, 'barcode', e.target.value)}
                      placeholder="مسح بالباركود..."
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">سعر التكلفة (ج.م) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={v.costPrice}
                      onChange={(e) => handleVariantChange(index, 'costPrice', e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">سعر البيع (ج.م) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={v.sellingPrice}
                      onChange={(e) => handleVariantChange(index, 'sellingPrice', e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold text-emerald-400"
                    />
                  </div>

                  {/* SPECIFIC FIELDS: CLOTHING */}
                  {isClothing ? (
                    <>
                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">المقاس (Size)</label>
                        <select
                          value={v.size || 'M'}
                          onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="XS">XS</option>
                          <option value="S">S</option>
                          <option value="M">M</option>
                          <option value="L">L</option>
                          <option value="XL">XL</option>
                          <option value="XXL">XXL</option>
                          <option value="3XL">3XL</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">اللون</label>
                        <input
                          type="text"
                          value={v.color || ''}
                          onChange={(e) => handleVariantChange(index, 'color', e.target.value)}
                          placeholder="أحمر / كحلي"
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">الفئة العمرية/النوع</label>
                        <select
                          value={v.gender || 'UNISEX'}
                          onChange={(e) => handleVariantChange(index, 'gender', e.target.value)}
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="MEN">رجالي</option>
                          <option value="WOMEN">حريمي</option>
                          <option value="KIDS">أطفال</option>
                          <option value="UNISEX">للجنسين</option>
                        </select>
                      </div>
                    </>
                  ) : (
                    /* SPECIFIC FIELDS: HOME FURNISHING */
                    <>
                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">الطول (سم)</label>
                        <input
                          type="number"
                          value={v.length || ''}
                          onChange={(e) => handleVariantChange(index, 'length', e.target.value)}
                          placeholder="200"
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">العرض (سم)</label>
                        <input
                          type="number"
                          value={v.width || ''}
                          onChange={(e) => handleVariantChange(index, 'width', e.target.value)}
                          placeholder="180"
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-gray-400 mb-1">الوزن (كجم)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={v.weight || ''}
                          onChange={(e) => handleVariantChange(index, 'weight', e.target.value)}
                          placeholder="1.5"
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">الكمية الافتتاحية للمخزن</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={v.initialQuantity}
                      onChange={(e) => handleVariantChange(index, 'initialQuantity', e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold text-indigo-400"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Link
            href="/products"
            className="px-5 py-2.5 rounded-xl border border-gray-800 text-xs font-semibold text-gray-400 hover:text-white"
          >
            إلغاء
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>حفظ المنتج في الكتالوج</span>}
          </button>
        </div>
      </form>
    </div>
  );
}
