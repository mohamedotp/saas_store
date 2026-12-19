'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingCart,
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  Printer,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Package,
  User,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

export default function POSPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);

  // Payment Modal state
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paidAmount, setPaidAmount] = useState(0);
  const [submittingSale, setSubmittingSale] = useState(false);

  // Completed Order receipt state
  const [completedOrder, setCompletedOrder] = useState(null);

  const barcodeInputRef = useRef(null);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const json = await res.json();
      if (json.success) {
        setProducts(json.data.products);
      }
    } catch (err) {
      console.error('Fetch products error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle Barcode Scan or Fast Search
  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    if (!search.trim()) return;

    // Search by SKU or Barcode
    const searchLower = search.trim().toLowerCase();
    let foundVariant = null;
    let parentProduct = null;

    for (const p of products) {
      for (const v of p.variants) {
        if (
          v.sku.toLowerCase() === searchLower ||
          (v.barcode && v.barcode.toLowerCase() === searchLower)
        ) {
          foundVariant = v;
          parentProduct = p;
          break;
        }
      }
      if (foundVariant) break;
    }

    if (foundVariant && parentProduct) {
      addToCart(parentProduct, foundVariant);
      setSearch('');
    } else {
      // Filter list
    }
  };

  const addToCart = (product, variant) => {
    const existingIndex = cart.findIndex((item) => item.variantId === variant.id);

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.name,
          variantId: variant.id,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          unit: product.unit,
          price: parseFloat(variant.sellingPrice),
          quantity: 1,
        },
      ]);
    }
  };

  const updateQuantity = (variantId, delta) => {
    setCart(
      cart
        .map((item) => {
          if (item.variantId === variantId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (variantId) => {
    setCart(cart.filter((item) => item.variantId !== variantId));
  };

  // Calculations
  const subTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = Math.max(0, subTotal - parseFloat(discount || 0) + parseFloat(tax || 0));
  const changeAmount = Math.max(0, parseFloat(paidAmount || 0) - total);

  const openCheckout = () => {
    if (cart.length === 0) return;
    setPaidAmount(total);
    setShowCheckoutModal(true);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setSubmittingSale(true);

    try {
      const payload = {
        discount: parseFloat(discount || 0),
        tax: parseFloat(tax || 0),
        paymentMethod,
        paidAmount: parseFloat(paidAmount || 0),
        items: cart.map((item) => ({
          productVariantId: item.variantId,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر إتمام عملية البيع');
      }

      setCompletedOrder(json.data);
      setShowCheckoutModal(false);
      setCart([]);
      setDiscount(0);
      setTax(0);
      fetchProducts();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingSale(false);
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4 overflow-hidden">
      {/* LEFT: PRODUCTS LIST & BARCODE SCANNER */}
      <div className="flex-1 flex flex-col bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden min-w-0">
        {/* Barcode Search Header */}
        <div className="p-4 bg-gray-950/60 border-b border-gray-800">
          <form onSubmit={handleBarcodeSubmit} className="relative">
            <Barcode className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
            <input
              ref={barcodeInputRef}
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="امسح الباركود بالماسح الضوئي أو ابحث باسم المنتج..."
              className="w-full bg-gray-900 border border-gray-800 rounded-xl pr-11 pl-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
          </form>
        </div>

        {/* Products Grid */}
        <div className="flex-1 p-4 overflow-y-auto">
          {loading ? (
            <div className="h-full flex items-center justify-center text-xs text-gray-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              <span>جاري تحميل الكتالوج...</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {products
                .filter((p) =>
                  search
                    ? p.name.toLowerCase().includes(search.toLowerCase()) ||
                      p.variants.some((v) => v.sku.toLowerCase().includes(search.toLowerCase()))
                    : true
                )
                .map((product) =>
                  product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => addToCart(product, variant)}
                      className="p-3 bg-gray-950 hover:bg-gray-800/60 border border-gray-800 rounded-xl text-right transition-all flex flex-col justify-between gap-2 group"
                    >
                      <div>
                        <span className="text-[10px] text-indigo-400 font-mono block">
                          SKU: {variant.sku}
                        </span>
                        <h4 className="font-bold text-white text-xs line-clamp-1 group-hover:text-indigo-300">
                          {product.name}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {[variant.color, variant.size, variant.material].filter(Boolean).join(' - ')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-gray-800/60 pt-2">
                        <span className="font-bold text-emerald-400 text-xs">
                          {parseFloat(variant.sellingPrice).toFixed(2)} ج.م
                        </span>
                        <span className="text-[10px] bg-gray-900 text-gray-400 px-1.5 py-0.5 rounded border border-gray-800">
                          {product.unit}
                        </span>
                      </div>
                    </button>
                  ))
                )}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: INTERACTIVE CHECKOUT CART */}
      <div className="w-full lg:w-96 flex flex-col bg-gray-900/90 border border-gray-800 rounded-2xl overflow-hidden shrink-0 shadow-2xl">
        {/* Cart Header */}
        <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-950/60">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <ShoppingCart className="w-4 h-4 text-indigo-400" />
            <span>سلة البيع ({cart.length})</span>
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => setCart([])}
              className="text-[11px] text-red-400 hover:underline"
            >
              إفرغ السلة
            </button>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex-1 p-3 space-y-2 overflow-y-auto divide-y divide-gray-800/40">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
              <ShoppingCart className="w-12 h-12 stroke-1 mb-2 text-gray-700" />
              <p className="text-xs font-semibold">سلة البيع فارغة</p>
              <p className="text-[10px] text-gray-600 mt-1">امسح الباركود أو اضغط على المنتج لإضافته</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.variantId} className="pt-2 flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-white text-xs truncate">{item.productName}</h4>
                  <p className="text-[10px] text-gray-400 truncate">
                    {[item.size, item.color].filter(Boolean).join(' / ')} | {item.price} ج.م
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1.5 bg-gray-950 border border-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => updateQuantity(item.variantId, -1)}
                    className="p-1 text-gray-400 hover:text-white"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-bold text-xs text-white px-1.5">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.variantId, 1)}
                    className="p-1 text-gray-400 hover:text-white"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-right min-w-[4.5rem]">
                  <span className="font-bold text-emerald-400 text-xs block">
                    {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => removeFromCart(item.variantId)}
                  className="text-gray-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout Actions */}
        <div className="p-4 border-t border-gray-800 bg-gray-950/80 space-y-3">
          <div className="space-y-1.5 text-xs text-gray-300">
            <div className="flex justify-between">
              <span className="text-gray-400">المجموع الفرعي:</span>
              <span className="font-bold text-white">{subTotal.toFixed(2)} ج.م</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">خصم الفاتورة:</span>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-20 bg-gray-900 border border-gray-800 text-left px-2 py-0.5 rounded text-xs text-white"
              />
            </div>
            <div className="flex justify-between items-center border-t border-gray-800/60 pt-2 text-sm font-bold text-white">
              <span>الإجمالي النهائي:</span>
              <span className="text-emerald-400 text-lg">{total.toFixed(2)} ج.م</span>
            </div>
          </div>

          <button
            onClick={openCheckout}
            disabled={cart.length === 0}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            <span>الدفع والدفع الآن ({total.toFixed(2)} ج.م)</span>
          </button>
        </div>
      </div>

      {/* CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5">
            <h2 className="text-lg font-bold text-white">نافذة تحصيل المبلغ</h2>

            <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 text-center space-y-1">
              <span className="text-xs text-gray-400">المبلغ المطلوب سداده</span>
              <p className="text-3xl font-extrabold text-emerald-400">{total.toFixed(2)} ج.م</p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-2">طريقة الدفع</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CASH')}
                    className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                      paymentMethod === 'CASH'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                        : 'bg-gray-950 border-gray-800 text-gray-400'
                    }`}
                  >
                    <Banknote className="w-5 h-5" />
                    <span className="text-xs font-semibold">نقداً (كاش)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CARD')}
                    className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                      paymentMethod === 'CARD'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                        : 'bg-gray-950 border-gray-800 text-gray-400'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-xs font-semibold">بطاقة (Visa/Master)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">المبلغ المستلم من العميل</label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              {paymentMethod === 'CASH' && (
                <div className="bg-gray-950 p-3 rounded-xl border border-gray-800 flex items-center justify-between text-xs">
                  <span className="text-gray-400">باقي الفلوس للعميل (الفيشة):</span>
                  <span className="font-bold text-amber-400 text-base">{changeAmount.toFixed(2)} ج.م</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCheckoutModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submittingSale}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-6 py-2.5 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  {submittingSale ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>تأكيد الفاتورة والطباعة</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT RECEIPT MODAL */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <div className="flex flex-col items-center text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
              <h2 className="text-lg font-bold text-white">تم الفاتورة والبيع بنجاح!</h2>
              <p className="text-xs text-gray-400 font-mono">فاتورة #{completedOrder.invoiceNumber}</p>
            </div>

            <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">الإجمالي:</span>
                <span className="font-bold text-white">{parseFloat(completedOrder.total).toFixed(2)} ج.م</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">طريقة الدفع:</span>
                <span className="font-bold text-indigo-400">{completedOrder.paymentMethod}</span>
              </div>
              {completedOrder.changeAmount > 0 && (
                <div className="flex justify-between border-t border-gray-800 pt-2 text-amber-400 font-bold">
                  <span>باقي العميل:</span>
                  <span>{parseFloat(completedOrder.changeAmount).toFixed(2)} ج.م</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الإيصال (Print)</span>
              </button>
              <button
                onClick={() => setCompletedOrder(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
