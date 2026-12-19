'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  Building,
  DollarSign,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Loader2,
  History
} from 'lucide-react';

export default function AccountingPage() {
  const [activeTab, setActiveTab] = useState('cashflow'); // 'cashflow' | 'receivables' | 'payables'
  const [cashFlow, setCashFlow] = useState(null);
  const [receivablesData, setReceivablesData] = useState(null);
  const [payablesData, setPayablesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAccountingData = async () => {
    setLoading(true);
    setError('');
    try {
      const [cfRes, arRes, apRes] = await Promise.all([
        fetch('/api/accounting/cash-flow'),
        fetch('/api/accounting/receivables'),
        fetch('/api/accounting/payables'),
      ]);

      const cfJson = await cfRes.json();
      const arJson = await arRes.json();
      const apJson = await apRes.json();

      if (cfJson.success) setCashFlow(cfJson.data);
      if (arJson.success) setReceivablesData(arJson.data);
      if (apJson.success) setPayablesData(apJson.data);
    } catch (err) {
      console.error('Fetch accounting error:', err);
      setError('تعذر تحميل البيانات المالية والحسابية');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccountingData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white mb-1">المركز المالي والحسابات العامة (Accounting Engine)</h1>
        <p className="text-xs text-gray-400">حركة السيولة النقدية (Cash Flow)، حسابات العملاء الآجلة (A/R)، ومستحقات الموردين (A/P)</p>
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
          onClick={() => setActiveTab('cashflow')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'cashflow'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>حركة السيولة النقدية (Cash Flow)</span>
        </button>

        <button
          onClick={() => setActiveTab('receivables')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'receivables'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>ديون العملاء الآجلة (Accounts Receivable)</span>
        </button>

        <button
          onClick={() => setActiveTab('payables')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'payables'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>مستحقات الموردين (Accounts Payable)</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center text-gray-400 text-xs items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
          <span>جاري حساب القوائم والمركز المالي...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: CASH FLOW STATEMENT */}
          {activeTab === 'cashflow' && cashFlow && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
                  <span className="text-xs text-gray-400 font-medium block mb-2">رصيد الخزينة الافتتاحي (Opening Cash)</span>
                  <p className="text-2xl font-bold text-white">{cashFlow.openingCash.toLocaleString('ar-EG')} ج.م</p>
                  <span className="text-[11px] text-gray-500">بداية الوردية / الدرج</span>
                </div>

                <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
                  <span className="text-xs text-gray-400 font-medium block mb-2">صافي التغير في النقدية (Net Cash Flow)</span>
                  <p className={`text-2xl font-bold ${cashFlow.netCashFlow >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {cashFlow.netCashFlow >= 0 ? `+${cashFlow.netCashFlow.toLocaleString('ar-EG')}` : cashFlow.netCashFlow.toLocaleString('ar-EG')} ج.م
                  </p>
                  <span className="text-[11px] text-gray-500">المقبوضات مطروح منها المدفوعات</span>
                </div>

                <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl bg-gradient-to-b from-indigo-950/40 to-gray-900">
                  <span className="text-xs text-indigo-300 font-medium block mb-2">رصيد النقدية النهائي (Closing Cash)</span>
                  <p className="text-2xl font-extrabold text-emerald-400">{cashFlow.closingCash.toLocaleString('ar-EG')} ج.م</p>
                  <span className="text-[11px] text-emerald-400 font-medium">السيولة المتاحة فعلياً</span>
                </div>
              </div>

              {/* Cash Flow Breakdown Box */}
              <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white border-b border-gray-800 pb-3">تفاصيل حركة المقبوضات والمدفوعات</h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950 border border-gray-800/80">
                    <span className="text-gray-300 flex items-center gap-2">
                      <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                      <span>مبيعات نقداً (Cash Sales)</span>
                    </span>
                    <span className="font-bold text-emerald-400">+{cashFlow.cashSales.toLocaleString('ar-EG')} ج.م</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950 border border-gray-800/80">
                    <span className="text-gray-300 flex items-center gap-2">
                      <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                      <span>تحصيلات ديون العملاء (Customer Debt Collections)</span>
                    </span>
                    <span className="font-bold text-emerald-400">+{cashFlow.customerCollections.toLocaleString('ar-EG')} ج.م</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950 border border-gray-800/80">
                    <span className="text-gray-300 flex items-center gap-2">
                      <ArrowDownRight className="w-4 h-4 text-red-400" />
                      <span>المصروفات التشغيلية (Operational Expenses)</span>
                    </span>
                    <span className="font-bold text-red-400">-{cashFlow.totalExpenses.toLocaleString('ar-EG')} ج.م</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950 border border-gray-800/80">
                    <span className="text-gray-300 flex items-center gap-2">
                      <ArrowDownRight className="w-4 h-4 text-red-400" />
                      <span>مدفوعات فواتير الموردين (Supplier Payments)</span>
                    </span>
                    <span className="font-bold text-red-400">-{cashFlow.supplierPayments.toLocaleString('ar-EG')} ج.م</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ACCOUNTS RECEIVABLE */}
          {activeTab === 'receivables' && receivablesData && (
            <div className="space-y-6">
              <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl max-w-md">
                <span className="text-xs text-gray-400 font-medium block mb-1">إجمالي ديون العملاء المستحقة (A/R Total)</span>
                <p className="text-3xl font-extrabold text-amber-400">
                  {receivablesData.totalReceivables.toLocaleString('ar-EG')} ج.م
                </p>
                <span className="text-[11px] text-gray-500">مستحقات المحل لدى العملاء</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {receivablesData.receivables.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-gray-500 bg-gray-900/80 border border-gray-800 rounded-2xl">
                    لا توجد ديون مستحقة لدى العملاء حالياً.
                  </div>
                ) : (
                  receivablesData.receivables.map((item) => (
                    <div key={item.customerId} className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-sm">{item.customerName}</h4>
                        <span className="font-bold text-amber-400 text-sm">
                          متبقي: {item.remainingDebt.toLocaleString('ar-EG')} ج.م
                        </span>
                      </div>

                      <div className="bg-gray-950 p-3 rounded-xl border border-gray-800 space-y-1.5 text-xs">
                        <div className="flex justify-between text-gray-400">
                          <span>إجمالي الفواتير: {item.totalInvoiced.toLocaleString('ar-EG')} ج.م</span>
                          <span>المسدد: {item.totalPaid.toLocaleString('ar-EG')} ج.م</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ACCOUNTS PAYABLE */}
          {activeTab === 'payables' && payablesData && (
            <div className="space-y-6">
              <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl max-w-md">
                <span className="text-xs text-gray-400 font-medium block mb-1">إجمالي مستحقات الموردين (A/P Total)</span>
                <p className="text-3xl font-extrabold text-red-400">
                  {payablesData.totalPayables.toLocaleString('ar-EG')} ج.م
                </p>
                <span className="text-[11px] text-gray-500">مستحقات الموردين الواجب سدادها</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {payablesData.payables.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-gray-500 bg-gray-900/80 border border-gray-800 rounded-2xl">
                    لا توجد مستحقات معلقة للموردين حالياً.
                  </div>
                ) : (
                  payablesData.payables.map((item) => (
                    <div key={item.supplierId} className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-sm">{item.supplierName}</h4>
                        <span className="font-bold text-red-400 text-sm">
                          مستحق: {item.remainingPayable.toLocaleString('ar-EG')} ج.م
                        </span>
                      </div>

                      <div className="bg-gray-950 p-3 rounded-xl border border-gray-800 space-y-1.5 text-xs">
                        <div className="flex justify-between text-gray-400">
                          <span>إجمالي الشراء: {item.totalPurchased.toLocaleString('ar-EG')} ج.م</span>
                          <span>المسدد: {item.totalPaid.toLocaleString('ar-EG')} ج.م</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
