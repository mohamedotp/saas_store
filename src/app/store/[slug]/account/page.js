'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  User,
  Phone,
  Mail,
  PackageCheck,
  ArrowRight,
  LogOut,
  Clock,
  Truck,
  CheckCircle2,
} from 'lucide-react';

const STATUS_LABELS = {
  HELD: { label: 'قيد المراجعة والتجهيز', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
  PENDING: { label: 'قيد المراجعة', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
  SHIPPED: { label: 'تم الشحن مع المندوب', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: Truck },
  COMPLETED: { label: 'تم التسليم بنجاح', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
};

export default function CustomerAccountPage() {
  const params = useParams();
  const slug = params?.slug || 'my-store';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionData, setSessionData] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const raw = localStorage.getItem(`rawaj_customer_${slug}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        Promise.resolve().then(() => {
          if (active) {
            setSessionData(parsed);
            setHydrated(true);
          }
        });
        if (parsed?.customer?.phone) {
          fetch(`/api/store/${slug}/customer-auth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mode: 'login', phone: parsed.customer.phone }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => {
              if (active && j?.success && j.data) {
                setSessionData(j.data);
                localStorage.setItem(`rawaj_customer_${slug}`, JSON.stringify(j.data));
              }
            })
            .catch(() => {});
        }
        return () => {
          active = false;
        };
      }
    } catch {
      // Ignore
    }
    Promise.resolve().then(() => {
      if (active) setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`/api/store/${slug}/customer-auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, ...form }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر تسجيل الدخول.');
      }
      setSessionData(json.data);
      try {
        localStorage.setItem(`rawaj_customer_${slug}`, JSON.stringify(json.data));
      } catch {
        // Ignore
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setSessionData(null);
    try {
      localStorage.removeItem(`rawaj_customer_${slug}`);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href={`/store/${slug}`} className="font-extrabold text-lg text-slate-900">
          حساب العميل وتتبع الطلبات
        </Link>
        <Link
          href={`/store/${slug}`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-600 hover:underline"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للتسوق
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10">
        {!hydrated ? (
          <div className="py-16 text-center text-sm font-bold text-slate-500">جاري التحميل...</div>
        ) : !sessionData ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm max-w-md mx-auto space-y-6">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2.5 rounded-lg cursor-pointer ${
                  mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`py-2.5 rounded-lg cursor-pointer ${
                  mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                حساب عميل جديد
              </button>
            </div>

            <div className="text-center space-y-1">
              <h1 className="text-xl font-extrabold">
                {mode === 'login' ? 'تتبع طلباتك بسهولة' : 'إنشاء حساب عميل'}
              </h1>
              <p className="text-xs text-slate-500">
                أدخل رقم هاتفك المسجل في الطلب لعرض حالة الشحن والتفاصيل
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold mb-1">الاسم الكامل *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="مثال: أحمد محمد"
                      className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold mb-1">رقم الهاتف *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="01012345678"
                    className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold mb-1">البريد الإلكتروني (اختياري)</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@gmail.com"
                      className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? 'جاري التحقق...'
                  : mode === 'login'
                  ? 'دخول وعرض طلباتي'
                  : 'إنشاء الحساب'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-extrabold">أهلاً بك، {sessionData.customer.name}</h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  رقم الهاتف: {sessionData.customer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                تسجيل الخروج
              </button>
            </div>

            <h2 className="text-base font-extrabold flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-emerald-600" />
              سجل طلباتك ({sessionData.orders.length})
            </h2>

            {sessionData.orders.length === 0 ? (
              <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
                لا توجد طلبات مسجلة لهذا الرقم حتى الآن.
              </div>
            ) : (
              <div className="space-y-4">
                {sessionData.orders.map((ord) => {
                  const st = STATUS_LABELS[ord.status] || STATUS_LABELS.HELD;
                  const Icon = st.icon;
                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                          <span className="font-extrabold text-sm">طلب #{ord.orderNumber}</span>
                          <span className="text-xs text-slate-400 mr-2">{ord.date}</span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${st.color}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {st.label}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-slate-600">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {it.name} × {it.qty}
                            </span>
                            <strong>{(it.price * it.qty).toLocaleString('en-US')} ج.م</strong>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-extrabold">
                        <span>الإجمالي</span>
                        <span className="text-emerald-600">
                          {ord.total.toLocaleString('en-US')} ج.م
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
