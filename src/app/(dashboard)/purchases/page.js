'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
  ShoppingBag,
  Plus,
  Users,
  Building,
  Phone,
  Mail,
  Receipt,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  DollarSign
} from 'lucide-react';

export default function PurchasesPage() {
  const { hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState('bills'); // 'bills' | 'suppliers'
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Supplier modal state
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [supplierName, setSupplierName] = useState('');
  const [supplierPhone, setSupplierPhone] = useState('');
  const [supplierEmail, setSupplierEmail] = useState('');
  const [supplierAddress, setSupplierAddress] = useState('');
  const [submittingSupplier, setSubmittingSupplier] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [purRes, supRes] = await Promise.all([
        fetch('/api/purchases'),
        fetch('/api/suppliers'),
      ]);

      const purJson = await purRes.json();
      const supJson = await supRes.json();

      if (purJson.success) setPurchases(purJson.data);
      if (supJson.success) setSuppliers(supJson.data);
    } catch (err) {
      console.error('Fetch purchases data error:', err);
      setError('تعذر تحميل بيانات المشتريات والموردين');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    setSubmittingSupplier(true);
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: supplierName,
          phone: supplierPhone || undefined,
          email: supplierEmail || undefined,
          address: supplierAddress || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر إضافة المورد');
      }

      setShowSupplierModal(false);
      setSupplierName('');
      setSupplierPhone('');
      setSupplierEmail('');
      setSupplierAddress('');
      fetchData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingSupplier(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">المشتريات وإدارة الموردين</h1>
          <p className="text-xs text-gray-400">سجل فواتير توريد البضاعة للمخازن وأرصدة حسابات الموردين</p>
        </div>

        <div className="flex items-center gap-3">
          {hasPermission('CREATE', 'suppliers') && (
            <button
              onClick={() => setShowSupplierModal(true)}
              className="bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold px-4 py-2.5 rounded-xl border border-gray-700 flex items-center gap-2 transition-all"
            >
              <Building className="w-4 h-4 text-indigo-400" />
              <span>إضافة مورد جديد</span>
            </button>
          )}

          {hasPermission('CREATE', 'purchases') && (
            <Link
              href="/purchases/new"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>فاتورة شراء جديدة</span>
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

      {/* Tabs Navigation */}
      <div className="flex border-b border-gray-800">
        <button
          onClick={() => setActiveTab('bills')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'bills'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>فواتير الشراء والتوريد ({purchases.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'suppliers'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>دليل الموردين والأرصدة ({suppliers.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center text-gray-400 text-xs items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
          <span>جاري تحميل بيانات المشتريات...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: PURCHASES BILLS */}
          {activeTab === 'bills' && (
            <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs text-gray-300">
                  <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">رقم الفاتورة</th>
                      <th className="py-3.5 px-4 font-semibold">المورد</th>
                      <th className="py-3.5 px-4 font-semibold">عدد البنود</th>
                      <th className="py-3.5 px-4 font-semibold">إجمالي الفاتورة</th>
                      <th className="py-3.5 px-4 font-semibold">المدفوع</th>
                      <th className="py-3.5 px-4 font-semibold">المتبقي</th>
                      <th className="py-3.5 px-4 font-semibold">حالة الدفع</th>
                      <th className="py-3.5 px-4 font-semibold">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60">
                    {purchases.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-gray-500">
                          لا توجد فواتير شراء مسجلة حتى الآن.
                        </td>
                      </tr>
                    ) : (
                      purchases.map((p) => {
                        const total = parseFloat(p.total);
                        const paid = parseFloat(p.paidAmount);
                        const remaining = total - paid;

                        return (
                          <tr key={p.id} className="hover:bg-gray-800/30 transition-all">
                            <td className="py-4 px-4 font-bold text-white font-mono">
                              #{p.billNumber}
                            </td>
                            <td className="py-4 px-4 font-medium text-gray-200">
                              {p.supplier?.name}
                            </td>
                            <td className="py-4 px-4 text-gray-400">
                              {p.items?.length || 0} صنف
                            </td>
                            <td className="py-4 px-4 font-bold text-white">
                              {total.toFixed(2)} ج.م
                            </td>
                            <td className="py-4 px-4 font-bold text-emerald-400">
                              {paid.toFixed(2)} ج.م
                            </td>
                            <td className="py-4 px-4 font-bold text-amber-400">
                              {remaining.toFixed(2)} ج.م
                            </td>
                            <td className="py-4 px-4">
                              {p.status === 'PAID' && (
                                <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                  <CheckCircle2 className="w-3 h-3" /> مدفوعة بالكامل
                                </span>
                              )}
                              {p.status === 'PARTIAL' && (
                                <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                  <Clock className="w-3 h-3" /> دفع جزئي
                                </span>
                              )}
                              {p.status === 'UNPAID' && (
                                <span className="inline-flex items-center gap-1 text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                  غير مدفوعة
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-gray-500 text-[11px]">
                              {new Date(p.createdAt).toLocaleDateString('ar-EG')}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: SUPPLIERS DIRECTORY */}
          {activeTab === 'suppliers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {suppliers.map((sup) => (
                <div key={sup.id} className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold">
                        <Building className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm">{sup.name}</h3>
                        <p className="text-[11px] text-gray-400">{sup.phone || 'بدون هاتف'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-gray-950 p-3 rounded-xl border border-gray-800/80 text-xs">
                    <div>
                      <span className="text-[10px] text-gray-500 block">إجمالي توريد الفواتير</span>
                      <span className="font-bold text-white">{sup.totalPurchasesAmount.toLocaleString('ar-EG')} ج.م</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-500 block">المتبقي له (المستحق)</span>
                      <span className={`font-bold ${sup.outstandingBalance > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {sup.outstandingBalance.toLocaleString('ar-EG')} ج.م
                      </span>
                    </div>
                  </div>

                  {sup.address && (
                    <p className="text-[11px] text-gray-400 border-t border-gray-800/60 pt-2 truncate">
                      العنوان: {sup.address}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* CREATE SUPPLIER MODAL */}
      {showSupplierModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-white">إضافة مورد جديد</h2>

            <form onSubmit={handleCreateSupplier} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">اسم المورد / الشركة *</label>
                <input
                  type="text"
                  required
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="شركة النسيج العربية"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  value={supplierPhone}
                  onChange={(e) => setSupplierPhone(e.target.value)}
                  placeholder="01012345678"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={supplierEmail}
                  onChange={(e) => setSupplierEmail(e.target.value)}
                  placeholder="supplier@company.com"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">العنوان والملاحظات</label>
                <input
                  type="text"
                  value={supplierAddress}
                  onChange={(e) => setSupplierAddress(e.target.value)}
                  placeholder="العنوان التفصيلي..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSupplierModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submittingSupplier}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  {submittingSupplier ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>حفظ المورد</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
