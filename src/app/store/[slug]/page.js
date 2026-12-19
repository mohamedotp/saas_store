'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  Sparkles,
  Tag,
  Truck,
  CreditCard,
  Loader2,
  User,
  ShieldCheck,
  RefreshCw,
  Headphones,
  Phone,
  Mail,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import { INITIAL_SHIPPING_ZONES } from '@/lib/merchant-data';

export default function CustomerStorefrontPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug || 'my-store';

  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState({
    name: 'متجر رَوَاج',
    logoText: 'م',
    logoColor: '#059669',
    description: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: 'مصر',
    slug,
    shippingZones: INITIAL_SHIPPING_ZONES,
  });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [promotions, setPromotions] = useState([]);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartOpen, setCartOpen] = useState(() => searchParams?.get('cart') === 'open');
  const [cart, setCart] = useState([]);
  const cartLoadedRef = useRef(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');

  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    customerName: '',
    customerPhone: '',
    address: '',
    paymentMethod: 'CASH',
  });
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(`rawaj_cart_${slug}`);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          Promise.resolve().then(() => {
            setCart(parsed);
            cartLoadedRef.current = true;
          });
        } else {
          cartLoadedRef.current = true;
        }
      } else {
        cartLoadedRef.current = true;
      }
    } catch {
      cartLoadedRef.current = true;
    }

    let active = true;
    fetch(`/api/store/${slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !json.data) return;
        if (json.data.store) {
          setStore(json.data.store);
          const zones = json.data.store.shippingZones || INITIAL_SHIPPING_ZONES;
          if (zones.length > 0) {
            setSelectedZoneId(zones[0].id);
          }
        }
        setProducts(json.data.products || []);
        setCategories(json.data.categories || []);
        setPromotions(json.data.promotions || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!cartLoadedRef.current) return;
    try {
      localStorage.setItem(`rawaj_cart_${slug}`, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, slug]);

  const shippingZones = useMemo(
    () =>
      Array.isArray(store.shippingZones) && store.shippingZones.length > 0
        ? store.shippingZones
        : INITIAL_SHIPPING_ZONES,
    [store.shippingZones]
  );

  const activeZone = useMemo(
    () => shippingZones.find((z) => z.id === selectedZoneId) || shippingZones[0],
    [shippingZones, selectedZoneId]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = activeCategory === 'all' || p.categoryName === activeCategory;
      const q = search.trim().toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, activeCategory, search]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (appliedPromo.type === 'PERCENTAGE') {
      return Math.round((subtotal * appliedPromo.value) / 100);
    }
    return Math.min(subtotal, appliedPromo.value);
  }, [appliedPromo, subtotal]);

  const shippingFee = cart.length > 0 ? Number(activeZone?.fee ?? 60) : 0;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);

  const handleApplyCoupon = () => {
    setPromoMsg('');
    const code = couponInput.trim().toUpperCase();
    const found = promotions.find((p) => p.code === code);
    if (!found) {
      setAppliedPromo(null);
      setPromoMsg('كود الخصم غير صالح أو غير مفعل.');
      return;
    }
    setAppliedPromo(found);
    setPromoMsg(`تم تطبيق الخصم (${found.code}) بنجاح!`);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setOrderError('');
    if (!customerForm.customerName.trim() || !customerForm.customerPhone.trim() || !customerForm.address.trim()) {
      setOrderError('يرجى إدخال الاسم ورقم الهاتف وعنوان التوصيل.');
      return;
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch(`/api/store/${slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...customerForm,
          city: activeZone?.name || 'القاهرة',
          items: cart,
          discount: discountAmount,
          shippingFee,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر إرسال الطلب.');
      }
      setOrderConfirmation(json.data);
      setCart([]);
      setAppliedPromo(null);
      setCheckoutOpen(false);
      setCartOpen(false);
    } catch (err) {
      setOrderError(err.message || 'حدث خطأ أثناء تأكيد الطلب.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-700 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
        <span className="text-sm font-bold">جاري تحميل المتجر...</span>
      </div>
    );
  }

  const primaryColor = store.logoColor || '#059669';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Announcement Bar */}
      <div
        className="text-white text-center py-2 px-4 text-xs font-bold"
        style={{ backgroundColor: primaryColor }}
      >
        توصيل سريع لجميع محافظات مصر • الدفع عند الاستلام أو أونلاين • تتبع طلبك بسهولة
      </div>

      {/* Storefront Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link href={`/store/${slug}`} className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-9 h-9 rounded-xl text-white font-extrabold flex items-center justify-center shadow-xs"
            style={{ backgroundColor: primaryColor }}
          >
            {store.logoText}
          </div>
          <span className="font-extrabold text-lg text-slate-900">{store.name}</span>
        </Link>

        <div className="hidden md:block relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن منتج في المتجر..."
            className="w-full pr-10 pl-4 py-2 rounded-xl bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/store/${slug}/account`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <User className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">حسابي وطلباتي</span>
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>السلة ({totalItems})</span>
          </button>
        </div>
      </header>

      {/* Order Confirmation Banner */}
      {orderConfirmation && (
        <div className="max-w-5xl mx-auto mt-6 px-4 w-full">
          <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 shrink-0" />
              <div>
                <h2 className="text-lg font-extrabold text-emerald-950">
                  تم استلام طلبك بنجاح! رقم الطلب #{orderConfirmation.orderNumber}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-800">
                  الإجمالي: {orderConfirmation.totalAmount.toLocaleString('en-US')} ج.م • يمكنك متابعة حالة الطلب من صفحة حسابي.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/store/${slug}/account`}
                className="px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-bold"
              >
                تتبع الطلب
              </Link>
              <button
                type="button"
                onClick={() => setOrderConfirmation(null)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                متابعة التسوق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-6 w-full">
        <div className="rounded-3xl bg-gradient-to-l from-slate-900 via-slate-800 to-emerald-950 text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden shadow-lg">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              أهلاً بك في {store.name}
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              تسوق أحدث المنتجات بأفضل الأسعار في مصر
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
              {store.description ||
                'جودة مضمونة، شحن سريع لجميع محافظات مصر، وخيارات دفع مرنة عند الاستلام أو أونلاين.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#products-section"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white text-sm font-bold shadow-md transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: primaryColor }}
              >
                تصفح المنتجات
                <ArrowLeft className="w-4 h-4" />
              </a>
              <Link
                href={`/store/${slug}/account`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold"
              >
                تتبع طلباتك
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 space-y-1.5">
              <Truck className="w-5 h-5 text-emerald-400" />
              <p className="text-sm font-extrabold">شحن لكل المحافظات</p>
              <p className="text-[11px] text-slate-300">بدءاً من {shippingZones[0]?.fee || 55} ج.م</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 space-y-1.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <p className="text-sm font-extrabold">دفع آمن 100%</p>
              <p className="text-[11px] text-slate-300">عند الاستلام أو أونلاين</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 space-y-1.5">
              <RefreshCw className="w-5 h-5 text-emerald-400" />
              <p className="text-sm font-extrabold">استبدال واسترجاع</p>
              <p className="text-[11px] text-slate-300">ضمان حقيقي خلال 14 يوم</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 space-y-1.5">
              <Headphones className="w-5 h-5 text-emerald-400" />
              <p className="text-sm font-extrabold">دعم عملاء سريع</p>
              <p className="text-[11px] text-slate-300">{store.phone || 'متاح يومياً'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Search */}
      <div className="md:hidden px-4 pb-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
          />
        </div>
      </div>

      {/* Categories Filter */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-4 w-full flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              activeCategory === 'all'
                ? 'text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
            style={activeCategory === 'all' ? { backgroundColor: primaryColor } : undefined}
          >
            كل المنتجات ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.name)}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                activeCategory === cat.name
                  ? 'text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
              style={activeCategory === cat.name ? { backgroundColor: primaryColor } : undefined}
            >
              {cat.name}
            </button>
          ))}
        </section>
      )}

      {/* Products Grid */}
      <main id="products-section" className="max-w-7xl mx-auto px-4 sm:px-8 py-6 flex-1 w-full">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-extrabold text-slate-900">المنتجات المتوفرة</h2>
          <span className="text-xs font-semibold text-slate-500">
            {filteredProducts.length} منتج
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center space-y-2">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-lg font-extrabold text-slate-800">لا توجد منتجات معروضة حالياً</h3>
            <p className="text-sm text-slate-500">
              سيتم عرض منتجات {store.name} هنا فور إضافتها من لوحة تحكم التاجر.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-all group"
              >
                <Link href={`/store/${slug}/products/${product.id}`} className="block">
                  <div className="h-52 bg-slate-100 flex items-center justify-center overflow-hidden relative">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <ShoppingBag className="w-10 h-10 text-slate-300" />
                    )}
                    {product.compareAtPrice > product.price && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                        عرض خاص
                      </span>
                    )}
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-400">
                      {product.categoryName}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1 group-hover:text-emerald-600 transition-colors">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-base font-extrabold" style={{ color: primaryColor }}>
                        {product.price.toLocaleString('en-US')} ج.م
                      </span>
                      {product.compareAtPrice > product.price && (
                        <span className="text-xs text-slate-400 line-through">
                          {product.compareAtPrice.toLocaleString('en-US')} ج.م
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
                <div className="p-4 pt-0 flex gap-2">
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="flex-1 py-2.5 rounded-xl text-white text-xs font-bold transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    أضف للسلة +
                  </button>
                  <Link
                    href={`/store/${slug}/products/${product.id}`}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    التفاصيل
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Rich Store Footer */}
      <footer className="bg-slate-900 text-slate-300 mt-14 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <h3 className="text-base font-extrabold text-white">{store.name}</h3>
            <p className="text-slate-400 leading-relaxed">
              {store.description || 'متجر إلكتروني يقدم أفضل المنتجات بجودة عالية وتوصيل سريع في مصر.'}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white">روابط سريعة</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href={`/store/${slug}`} className="hover:text-white">
                  الرئيسية والمنتجات
                </Link>
              </li>
              <li>
                <Link href={`/store/${slug}/account`} className="hover:text-white">
                  حساب العميل وتتبع الطلبات
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white">تواصل معنا</h4>
            {store.phone && (
              <p className="flex items-center gap-2 text-slate-400">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>{store.phone}</span>
              </p>
            )}
            {store.email && (
              <p className="flex items-center gap-2 text-slate-400">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                <span>{store.email}</span>
              </p>
            )}
            <p className="flex items-center gap-2 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>{store.address || 'مصر'}</span>
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} {store.name} • مدعوم بواسطة منصة رَوَاج
        </div>
      </footer>

      {/* Cart Drawer with Governorate Shipping Selector */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-extrabold">سلة التسوق ({totalItems})</h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-14 text-slate-500 text-sm">
                  سلة التسوق فارغة. أضف منتجات للبدء!
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                      <p className="text-xs font-extrabold text-emerald-600 mt-0.5">
                        {item.price} ج.م
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -item.qty)}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}

              {/* Governorate / Shipping Zone Selector */}
              {cart.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    اختر المحافظة / منطقة الشحن لحساب التكلفة:
                  </label>
                  <select
                    value={activeZone?.id || ''}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold"
                  >
                    {shippingZones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name} — {zone.fee} ج.م ({zone.eta})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Coupon */}
              {cart.length > 0 && (
                <div className="pt-1 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="هل لديك كود خصم؟"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      تطبيق
                    </button>
                  </div>
                  {promoMsg && <p className="text-xs font-semibold text-emerald-600">{promoMsg}</p>}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">المجموع الفرعي:</span>
                  <strong>{subtotal.toLocaleString('en-US')} ج.م</strong>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>الخصم:</span>
                    <strong>-{discountAmount.toLocaleString('en-US')} ج.م</strong>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">الشحن ({activeZone?.name}):</span>
                  <strong>{shippingFee} ج.م</strong>
                </div>
                <div className="flex justify-between text-base font-extrabold pt-2 border-t border-slate-200">
                  <span>الإجمالي:</span>
                  <span className="text-emerald-600">{total.toLocaleString('en-US')} ج.م</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="w-full py-3 rounded-xl text-white text-sm font-bold cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  إتمام الطلب الآن
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-extrabold">إتمام الطلب والشحن</h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">
                {orderError}
              </div>
            )}

            <form onSubmit={handlePlaceOrder} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="الاسم الكامل *"
                  value={customerForm.customerName}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, customerName: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
                />
                <input
                  type="tel"
                  required
                  placeholder="رقم الهاتف (010...) *"
                  value={customerForm.customerPhone}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, customerPhone: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  منطقة الشحن:
                </label>
                <select
                  value={activeZone?.id || ''}
                  onChange={(e) => setSelectedZoneId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
                >
                  {shippingZones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} — {zone.fee} ج.م ({zone.eta})
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                required
                placeholder="العنوان بالتفصيل (الشارع، رقم العمارة، الشقة) *"
                value={customerForm.address}
                onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
              />

              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold text-slate-600">طريقة الدفع:</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setCustomerForm({ ...customerForm, paymentMethod: 'CASH' })}
                    className={`p-3 rounded-xl border font-bold flex items-center gap-2 cursor-pointer ${
                      customerForm.paymentMethod === 'CASH'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    الدفع عند الاستلام
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomerForm({ ...customerForm, paymentMethod: 'CARD' })}
                    className={`p-3 rounded-xl border font-bold flex items-center gap-2 cursor-pointer ${
                      customerForm.paymentMethod === 'CARD'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    دفع إلكتروني (Demo)
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="font-extrabold text-emerald-600">
                  الإجمالي: {total.toLocaleString('en-US')} ج.م
                </span>
                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {submittingOrder ? 'جاري التأكيد...' : 'تأكيد الطلب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
