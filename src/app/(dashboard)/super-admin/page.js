'use client';

import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Building2,
  Users,
  Shirt,
  Home,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  Plus,
  X,
  Store,
  Key
} from 'lucide-react';

export default function SuperAdminPage() {
  const [tenants, setTenants] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Create Tenant Modal State
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    tenantName: '',
    type: 'CLOTHING',
    plan: 'PRO',
    ownerName: '',
    ownerEmail: '',
    ownerPassword: '',
  });

  const fetchTenants = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/tenants');
      const json = await res.json();
      if (json.success) {
        setTenants(json.data.tenants);
        setMetrics(json.data.metrics);
      } else {
        setError(json.error?.message || 'تعذر تحميل قائمة المستأجرين');
      }
    } catch (err) {
      console.error('Fetch admin tenants error:', err);
      setError('حدث خطأ أثناء تحميل بيانات المنصة');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleToggleStatus = async (tenantId, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    if (!confirm(`هل أنت تأكد من تغيير حالة المتجر إلى ${nextStatus === 'ACTIVE' ? 'نشط' : 'معطل'}؟`)) return;

    try {
      const res = await fetch(`/api/admin/tenants/${tenantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (json.success) {
        fetchTenants();
      } else {
        alert(json.error?.message || 'تعذر تغيير الحالة');
      }
    } catch (err) {
      console.error('Toggle status error:', err);
    }
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (json.success) {
        setShowModal(false);
        setFormData({
          tenantName: '',
          type: 'CLOTHING',
          plan: 'PRO',
          ownerName: '',
          ownerEmail: '',
          ownerPassword: '',
        });
        fetchTenants();
        alert('تم إنشاء متجر جديد وحساب مالك المتجر بنجاح!');
      } else {
        alert(json.error?.message || 'تعذر إنشاء الحساب');
      }
    } catch (err) {
      console.error('Create tenant error:', err);
      alert('حدث خطأ أثناء إنشاء المتجر');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-6 h-6 text-indigo-400" />
            <h1 className="text-xl font-bold text-white">لوحة التحكم الفائقة للأنظمة (Super Admin Control Room)</h1>
          </div>
          <p className="text-xs text-gray-400">إدارة المتاجر، إنشاء حسابات العملاء الجدد، ومراقبة مؤشرات المنصة</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء متجر وحساب جديد</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SaaS Business Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">الإيراد الشهري المتكرر (MRR)</span>
            <p className="text-2xl font-bold text-emerald-400">${metrics.mrr.toLocaleString('ar-EG')} / شهرياً</p>
            <span className="text-[11px] text-emerald-500">{metrics.activeTenants} متاجر نشطة</span>
          </div>

          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">الإيراد السنوي المتكرر (ARR)</span>
            <p className="text-2xl font-bold text-indigo-400">${metrics.arr.toLocaleString('ar-EG')} / سنوياً</p>
            <span className="text-[11px] text-indigo-300">مجموع اشتراكات المنصة</span>
          </div>

          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">معدل الإلغاء (Churn Rate)</span>
            <p className="text-2xl font-bold text-amber-400">{metrics.churnRate}%</p>
            <span className="text-[11px] text-amber-500">{metrics.suspendedTenants} حسابات معطلة</span>
          </div>

          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">إجمالي المتاجر (Total Tenants)</span>
            <p className="text-2xl font-bold text-white">{metrics.totalTenants} متجر</p>
            <span className="text-[11px] text-gray-400">ملابس ومفروشات</span>
          </div>
        </div>
      )}

      {/* Tenants Table */}
      <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex justify-center text-gray-400 text-xs items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
            <span>جاري تحميل بيانات المتاجر والمستأجرين...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs text-gray-300">
              <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">اسم المتجر / الشركة</th>
                  <th className="py-3.5 px-4 font-semibold">نوع النشاط</th>
                  <th className="py-3.5 px-4 font-semibold">الباقة الحالية</th>
                  <th className="py-3.5 px-4 font-semibold">المستخدمين / الفروع</th>
                  <th className="py-3.5 px-4 font-semibold">إجمالي الفواتير</th>
                  <th className="py-3.5 px-4 font-semibold">حالة الحساب</th>
                  <th className="py-3.5 px-4 font-semibold">التحكم بالحساب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {tenants.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-800/30 transition-all">
                    <td className="py-4 px-4 font-bold text-white">
                      <div>
                        <p className="text-white text-xs">{t.name}</p>
                        <p className="text-[10px] text-gray-500 font-mono">ID: {t.id.slice(0, 8)}</p>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {t.type === 'CLOTHING' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded font-medium">
                          <Shirt className="w-3 h-3" /> ملابس
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded font-medium">
                          <Home className="w-3 h-3" /> مفروشات
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 font-bold text-indigo-400">
                      {t.activePlan}
                    </td>

                    <td className="py-4 px-4 text-gray-300">
                      {t.usersCount} مستخدم | {t.branchesCount} فرع
                    </td>

                    <td className="py-4 px-4 font-bold text-white">
                      {t.ordersCount} فاتورة
                    </td>

                    <td className="py-4 px-4">
                      {t.status === 'ACTIVE' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> نشط
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                          <XCircle className="w-3 h-3" /> معطل (Suspended)
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleToggleStatus(t.id, t.status)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                          t.status === 'ACTIVE'
                            ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30'
                        }`}
                      >
                        {t.status === 'ACTIVE' ? 'تعطيل الحساب' : 'تفعيل الحساب'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE TENANT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Store className="w-4 h-4 text-indigo-400" />
                <span>إنشاء متجر وحساب مالك جديد</span>
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">اسم المتجر / الشركة</label>
                <input
                  type="text"
                  required
                  value={formData.tenantName}
                  onChange={(e) => setFormData({ ...formData, tenantName: e.target.value })}
                  placeholder="مثال: محل الأناقة للملابس"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">نوع النشاط التجاري</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="CLOTHING">ملابس وجاهز</option>
                    <option value="HOME_FURNISHING">مفروشات ومنسوجات</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 font-semibold mb-1">باقة الاشتراك</label>
                  <select
                    value={formData.plan}
                    onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white font-bold text-indigo-400"
                  >
                    <option value="BASIC">BASIC ($19)</option>
                    <option value="PRO">PRO ($49)</option>
                    <option value="ENTERPRISE">ENTERPRISE ($99)</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-gray-800 pt-3">
                <label className="block text-gray-300 font-semibold mb-1">اسم صاحب المتجر</label>
                <input
                  type="text"
                  required
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  placeholder="مثال: أحمد محمود"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white mb-3"
                />

                <label className="block text-gray-300 font-semibold mb-1">اسم المستخدم / البريد الإلكتروني لدخول صاحب المتجر</label>
                <input
                  type="text"
                  required
                  value={formData.ownerEmail}
                  onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                  placeholder="مثال: ahmed_store أو ahmed@store.com"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white mb-3"
                />

                <label className="block text-gray-300 font-semibold mb-1">كلمة المرور لصاحب المتجر</label>
                <input
                  type="password"
                  required
                  value={formData.ownerPassword}
                  onChange={(e) => setFormData({ ...formData, ownerPassword: e.target.value })}
                  placeholder="••••••••"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>تأكيد إنشاء الحساب والمتجر</span>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
