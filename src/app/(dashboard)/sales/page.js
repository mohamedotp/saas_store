'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
  ShoppingCart,
  TrendingUp,
  Receipt,
  Plus,
  Loader2,
  AlertCircle,
  CreditCard,
  Banknote,
  Calendar
} from 'lucide-react';

export default function SalesDashboardPage() {
  const { hasPermission } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/orders');
      const json = await res.json();
      if (json.success) {
        setOrders(json.data);
      } else {
        setError(json.error?.message || 'تعذر تحميل المبيعات');
      }
    } catch (err) {
      console.error('Fetch orders error:', err);
      setError('حدث خطأ أثناء تحميل سجل المبيعات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const totalSalesVolume = orders.reduce((acc, o) => acc + parseFloat(o.total), 0);
  const cashSalesTotal = orders.filter(o => o.paymentMethod === 'CASH').reduce((acc, o) => acc + parseFloat(o.total), 0);
  const cardSalesTotal = orders.filter(o => o.paymentMethod === 'CARD').reduce((acc, o) => acc + parseFloat(o.total), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">إدارة المبيعات والفواتير</h1>
          <p className="text-xs text-gray-400">سجل فواتير البيع وإجمالي الإيرادات اليومية والشهرية</p>
        </div>

        {hasPermission('CREATE', 'sales') && (
          <Link
            href="/sales/pos"
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>فتح شاشة الكاشير (POS Checkout)</span>
          </Link>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Sales Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
          <span className="text-xs text-gray-400 font-medium block mb-2">إجمالي المبيعات الإجمالية</span>
          <p className="text-2xl font-bold text-white">{totalSalesVolume.toLocaleString('ar-EG')} ج.م</p>
          <span className="text-[11px] text-gray-500 font-medium">{orders.length} عملية بيع</span>
        </div>

        <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-medium">مبيعات نقدية (كاش)</span>
            <Banknote className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400">{cashSalesTotal.toLocaleString('ar-EG')} ج.م</p>
          <span className="text-[11px] text-emerald-500 font-medium">المقبوضات الكاش</span>
        </div>

        <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-medium">مبيعات بطاقات (فيزا/ماستر)</span>
            <CreditCard className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-indigo-400">{cardSalesTotal.toLocaleString('ar-EG')} ج.م</p>
          <span className="text-[11px] text-indigo-500 font-medium">تحويل البنك</span>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex justify-center text-gray-400 text-xs items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
            <span>جاري تحميل سجل المبيعات...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs text-gray-300">
              <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">رقم الفاتورة</th>
                  <th className="py-3.5 px-4 font-semibold">عدد الأصناف</th>
                  <th className="py-3.5 px-4 font-semibold">إجمالي الفاتورة</th>
                  <th className="py-3.5 px-4 font-semibold">طريقة الدفع</th>
                  <th className="py-3.5 px-4 font-semibold">التاريخ والتوقيت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-500">
                      لا توجد فواتير مبيعات مسجلة حتى الآن.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="hover:bg-gray-800/30 transition-all">
                      <td className="py-4 px-4 font-bold text-white font-mono">
                        #{o.invoiceNumber}
                      </td>
                      <td className="py-4 px-4 text-gray-400">
                        {o.items?.length || 0} صنف
                      </td>
                      <td className="py-4 px-4 font-bold text-emerald-400">
                        {parseFloat(o.total).toFixed(2)} ج.م
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
                          {o.paymentMethod === 'CASH' ? 'كاش (نقدي)' : 'بطاقة إلكترونية'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-400 font-mono text-[11px]">
                        {new Date(o.createdAt).toLocaleString('ar-EG')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
