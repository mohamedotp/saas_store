'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingBag,
  ArrowRight,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Building,
  Receipt
} from 'lucide-react';

export default function NewPurchasePage() {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [billNumber, setBillNumber] = useState(`PUR-${Date.now().toString().slice(-6)}`);
  const [supplierId, setSupplierId] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);

  const [items, setItems] = useState([
    {
      productVariantId: '',
      quantity: 10,
      costPrice: 100,
    },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [supRes, prodRes] = await Promise.all([
          fetch('/api/suppliers'),
          fetch('/api/products'),
        ]);

        const supJson = await supRes.json();
        const prodJson = await prodRes.json();

        if (supJson.success) {
          setSuppliers(supJson.data);
          if (supJson.data.length > 0) setSupplierId(supJson.data[0].id);
        }

        if (prodJson.success) {
          setProducts(prodJson.data.products);
          // Set initial variant if available
          if (prodJson.data.products[0]?.variants?.[0]) {
            setItems([
              {
                productVariantId: prodJson.data.products[0].variants[0].id,
                quantity: 10,
                costPrice: parseFloat(prodJson.data.products[0].variants[0].costPrice),
              },
            ]);
          }
        }
      } catch (err) {
        console.error('Fetch error:', err);
      }
    };
    fetchData();
  }, []);

  const handleAddItem = () => {
    const firstVariantId = products[0]?.variants?.[0]?.id || '';
    const firstCost = products[0]?.variants?.[0]?.costPrice || 100;

    setItems([
      ...items,
      {
        productVariantId: firstVariantId,
        quantity: 10,
        costPrice: parseFloat(firstCost),
      },
    ]);
  };

  const handleRemoveItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;

    // Auto update cost price when variant is selected
    if (field === 'productVariantId') {
      for (const p of products) {
        const found = p.variants.find((v) => v.id === value);
        if (found) {
          updated[index].costPrice = parseFloat(found.costPrice);
          break;
        }
      }
    }

    setItems(updated);
  };

  // Calculations
  const subTotal = items.reduce((acc, item) => acc + (parseFloat(item.quantity || 0) * parseFloat(item.costPrice || 0)), 0);
  const total = Math.max(0, subTotal - parseFloat(discount || 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supplierId) {
      setError('برجاء اختيار المورد أولاً');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        billNumber,
        supplierId,
        discount: parseFloat(discount || 0),
        paidAmount: parseFloat(paidAmount || 0),
        items: items.map((i) => ({
          productVariantId: i.productVariantId,
          quantity: parseFloat(i.quantity),
          costPrice: parseFloat(i.costPrice),
        })),
      };

      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر حفظ فاتورة الشراء');
      }

      router.push('/purchases');
    } catch (err) {
      console.error('Submit purchase error:', err);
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
            href="/purchases"
            className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">تسجيل فاتورة شراء وتوريد بضاعة</h1>
            <p className="text-xs text-gray-400">إدخال الفواتير وزيادة كميات رصيد المخزن تلقائياً</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bill & Supplier Setup */}
        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-gray-800 pb-3">
            <Building className="w-4 h-4 text-indigo-400" />
            <span>بيانات المورد والفاتورة</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">المورد *</label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {suppliers.length === 0 ? (
                  <option value="">لا يوجد موردون مسجلون (أضف مورد أولاً)</option>
                ) : (
                  suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.phone || 'بدون هاتف'})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">رقم الفاتورة *</label>
              <input
                type="text"
                required
                value={billNumber}
                onChange={(e) => setBillNumber(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Bill Items */}
        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-indigo-400" />
              <span>بنود وأصناف الشراء ({items.length})</span>
            </h2>

            <button
              type="button"
              onClick={handleAddItem}
              className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة صنف آخر</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="bg-gray-950 border border-gray-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-3">
                <div className="flex-1 w-full">
                  <label className="block text-[11px] text-gray-400 mb-1">المنتج والموديل</label>
                  <select
                    value={item.productVariantId}
                    onChange={(e) => handleItemChange(index, 'productVariantId', e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  >
                    {products.map((p) =>
                      p.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                          {p.name} - [{v.color || ''} {v.size || ''} {v.sku}]
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="w-full md:w-32">
                  <label className="block text-[11px] text-gray-400 mb-1">سعر التكلفة (ج.م)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    step="0.01"
                    value={item.costPrice}
                    onChange={(e) => handleItemChange(index, 'costPrice', e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="w-full md:w-28">
                  <label className="block text-[11px] text-gray-400 mb-1">الكمية المشتراة</label>
                  <input
                    type="number"
                    required
                    min={1}
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold text-indigo-400"
                  />
                </div>

                <div className="w-full md:w-32">
                  <label className="block text-[11px] text-gray-400 mb-1">الإجمالي</label>
                  <span className="block font-bold text-white text-xs py-1.5">
                    {(item.quantity * item.costPrice).toFixed(2)} ج.م
                  </span>
                </div>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="text-gray-500 hover:text-red-400 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Totals & Payments */}
        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">خصم الفاتورة (ج.م)</label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">المبلغ المدفوع للمورد الآن *</label>
              <input
                type="number"
                min={0}
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2 text-xs text-emerald-400 font-bold"
              />
            </div>

            <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 flex flex-col justify-center">
              <span className="text-[11px] text-gray-400 block mb-1">صافي الفاتورة الإجمالي</span>
              <span className="text-2xl font-bold text-white">{total.toFixed(2)} ج.م</span>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3">
          <Link
            href="/purchases"
            className="px-5 py-2.5 rounded-xl border border-gray-800 text-xs font-semibold text-gray-400 hover:text-white"
          >
            إلغاء
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>حفظ الفاتورة وزيادة المخزن</span>}
          </button>
        </div>
      </form>
    </div>
  );
}
