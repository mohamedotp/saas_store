'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  CreditCard,
  CheckCircle2,
  Zap,
  Shield,
  Star,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState('');

  const fetchSubscription = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/subscription');
      const json = await res.json();
      if (json.success) {
        setSubscription(json.data);
      } else {
        setError(json.error?.message || 'تعذر تحميل بيانات الاشتراك');
      }
    } catch (err) {
      console.error('Fetch subscription error:', err);
      setError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  const handleUpgrade = async (planTier) => {
    setUpgrading(true);
    try {
      const res = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planTier }),
      });
      const json = await res.json();
      if (json.success) {
        alert(`تم الترقية بنجاح إلى باقة ${planTier}!`);
        fetchSubscription();
      } else {
        alert(json.error?.message || 'تعذر ترقية الباقة');
      }
    } catch (err) {
      console.error('Upgrade error:', err);
    } finally {
      setUpgrading(false);
    }
  };

  const plans = [
    {
      id: 'BASIC',
      name: 'الباقة الأساسية (Basic)',
      price: '$19 / شهرياً',
      features: [
        'فرع واحد فقط',
        'حتى 5 موظفين',
        'حتى 500 منتج وصنف',
        'إدارة المخزون والكاشير',
        'دعم عبر البريد الإلكتروني',
      ],
    },
    {
      id: 'PRO',
      name: 'باقة المحترفين (Pro)',
      price: '$49 / شهرياً',
      popular: true,
      features: [
        'حتى 3 فروع',
        'حتى 20 موظف',
        'منتجات غير محدودة',
        'إشعارات فواتير الواتساب',
        'مساعد الذكاء الاصطناعي',
        'دعم فني أولوية',
      ],
    },
    {
      id: 'ENTERPRISE',
      name: 'باقة الشركات (Enterprise)',
      price: '$99 / شهرياً',
      features: [
        'فروع غير محدودة',
        'موظفين غير محدودين',
        'جميع خواص المنصة بالكامل',
        'ربط WhatsApp Cloud API كامل',
        'تقارير أرباح متقدمة وP&L',
        'مدير حساب خاص للشركة',
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white mb-1">خطط الاشتراك وترقية الحساب</h1>
        <p className="text-xs text-gray-400">إدارة باقة الاشتراك، الصلاحيات الفائقة، وتطوير خصائص المتجر</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex justify-center text-gray-400 text-xs items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
          <span>جاري تحميل بيانات الاشتراك...</span>
        </div>
      ) : (
        <>
          {/* Active Subscription Status Banner */}
          {subscription && (
            <div className="bg-gray-900/80 border border-gray-800 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
              <div>
                <span className="text-xs text-gray-400 block mb-1">باقة متجرك الحالية</span>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-extrabold text-white">
                    {subscription.plan === 'BASIC'
                      ? 'الباقة الأساسية'
                      : subscription.plan === 'PRO'
                      ? 'باقة المحترفين Pro'
                      : 'باقة الشركات Enterprise'}
                  </h2>
                  <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold px-3 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> نشط {subscription.status}
                  </span>
                </div>
              </div>

              <div className="text-right sm:text-left border-t sm:border-t-0 sm:border-r border-gray-800 pt-3 sm:pt-0 sm:pr-6">
                <span className="text-xs text-gray-400 block">تاريخ تجديد الباقة</span>
                <p className="text-sm font-bold text-gray-200 font-mono">
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString('ar-EG')}
                </p>
              </div>
            </div>
          )}

          {/* Pricing Tiers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {plans.map((p) => {
              const isCurrent = subscription?.plan === p.id;

              return (
                <div
                  key={p.id}
                  className={`bg-gray-900/80 border rounded-2xl p-6 flex flex-col justify-between space-y-6 relative ${
                    p.popular ? 'border-indigo-500/80 shadow-2xl shadow-indigo-600/10' : 'border-gray-800'
                  }`}
                >
                  {p.popular && (
                    <span className="absolute -top-3 right-6 bg-indigo-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-full shadow-lg">
                      الأكثر شعبية
                    </span>
                  )}

                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-white text-base">{p.name}</h3>
                      <p className="text-2xl font-extrabold text-indigo-400 mt-2">{p.price}</p>
                    </div>

                    <ul className="space-y-2.5 text-xs text-gray-300">
                      {p.features.map((f, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleUpgrade(p.id)}
                    disabled={isCurrent || upgrading}
                    className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                      isCurrent
                        ? 'bg-gray-800 text-gray-400 cursor-default'
                        : p.popular
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                        : 'bg-gray-800 hover:bg-gray-700 text-white'
                    }`}
                  >
                    {isCurrent ? <span>الباقة الحالية</span> : <span>ترقية إلى هذه الباقة</span>}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
