'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCw,
  Plus,
  Minus,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

export default function SingleProductPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug || 'my-store';
  const productId = params?.productId;

  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState({ name: 'المتجر', logoText: 'م' });
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/store/${slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !json.data) return;
        if (json.data.store) setStore(json.data.store);
        const found = (json.data.products || []).find((p) => p.id === productId);
        if (found) {
          setProduct(found);
          if (found.sizes?.length) setSelectedSize(found.sizes[0]);
          if (found.colors?.length) setSelectedColor(found.colors[0]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, productId]);

  const handleAddToCart = (buyNow = false) => {
    if (!product) return;
    try {
      const cartKey = `rawaj_cart_${slug}`;
      const existingRaw = localStorage.getItem(cartKey);
      const cart = existingRaw ? JSON.parse(existingRaw) : [];
      const itemIndex = cart.findIndex((i) => i.id === product.id);
      if (itemIndex >= 0) {
        cart[itemIndex].qty += qty;
      } else {
        cart.push({
          ...product,
          qty,
          selectedSize,
          selectedColor,
        });
      }
      localStorage.setItem(cartKey, JSON.stringify(cart));
    } catch {
      // Ignore
    }

    if (buyNow) {
      router.push(`/store/${slug}?cart=open`);
    } else {
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
        <span className="text-sm font-bold text-slate-700">جاري تحميل تفاصيل المنتج...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-slate-300" />
        <h1 className="text-xl font-extrabold text-slate-900">المنتج غير موجود</h1>
        <Link
          href={`/store/${slug}`}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
        >
          العودة للمتجر
        </Link>
      </div>
    );
  }

  const discountPct =
    product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href={`/store/${slug}`} className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl text-white font-extrabold flex items-center justify-center"
            style={{ backgroundColor: store.logoColor || '#059669' }}
          >
            {store.logoText}
          </div>
          <span className="font-extrabold text-lg">{store.name}</span>
        </Link>

        <Link
          href={`/store/${slug}`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-emerald-600"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للمتجر
        </Link>
      </header>

      {/* Product Details */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs">
          {/* Image */}
          <div className="lg:col-span-6">
            <div className="aspect-square rounded-2xl bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-100">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ShoppingBag className="w-16 h-16 text-slate-300" />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                  {product.categoryName}
                </span>
                {discountPct > 0 && (
                  <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold">
                    خصم {discountPct}%
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-emerald-600">
                  {product.price.toLocaleString('en-US')} ج.م
                </span>
                {product.compareAtPrice > product.price && (
                  <span className="text-base text-slate-400 line-through">
                    {product.compareAtPrice.toLocaleString('en-US')} ج.م
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {product.description ||
                  'منتج عالي الجودة متاح الآن للشحن السريع لجميع محافظات مصر مع إمكانية الدفع عند الاستلام.'}
              </p>

              {/* Sizes */}
              {product.sizes?.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-bold text-slate-700">المقاس:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSize(s)}
                        className={`px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                          selectedSize === s
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {product.colors?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-700">اللون:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        className={`px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                          selectedColor === c
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center gap-4 pt-2">
                <span className="text-xs font-bold text-slate-700">الكمية:</span>
                <div className="inline-flex items-center gap-2 p-1 rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 rounded-lg hover:bg-white cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-extrabold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="p-2 rounded-lg hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              {addedNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تمت إضافة المنتج إلى السلة بنجاح!</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
                >
                  أضف إلى السلة
                </button>
                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  className="flex-1 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
                >
                  اشترِ الآن
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>شحن لكل المحافظات</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>الدفع عند الاستلام</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RefreshCw className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>استبدال خلال 14 يوم</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
