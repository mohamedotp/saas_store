'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Boxes,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  History,
  Edit3,
  Loader2,
  AlertCircle,
  Search,
  CheckCircle2,
  XCircle,
  Plus
} from 'lucide-react';

export default function InventoryPage() {
  const { hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState('levels'); // 'levels' | 'movements'
  const [inventoryData, setInventoryData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Adjustment Modal
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newQuantity, setNewQuantity] = useState(0);
  const [adjustType, setAdjustType] = useState('ADJUSTMENT');
  const [adjustReason, setAdjustReason] = useState('تعديل جرد يدوي');
  const [submittingAdjust, setSubmittingAdjust] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    setError('');
    try {
      const [invRes, movRes] = await Promise.all([
        fetch('/api/inventory'),
        fetch('/api/inventory/movements'),
      ]);

      const invJson = await invRes.json();
      const movJson = await movRes.json();

      if (invJson.success) {
        setInventoryData(invJson.data.inventory);
        setSummary(invJson.data.summary);
      }
      if (movJson.success) {
        setMovements(movJson.data.movements);
      }
    } catch (err) {
      console.error('Fetch inventory error:', err);
      setError('تعذر تحميل بيانات المخزون');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const openAdjustModal = (item) => {
    setSelectedItem(item);
    setNewQuantity(item.quantity);
    setAdjustType('ADJUSTMENT');
    setAdjustReason('تعديل جرد يدوي');
    setShowAdjustModal(true);
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    setSubmittingAdjust(true);
    try {
      const res = await fetch('/api/inventory/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchId: selectedItem.branchId,
          productVariantId: selectedItem.variantId,
          newQuantity: parseFloat(newQuantity),
          type: adjustType,
          reason: adjustReason,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر تعديل المخزون');
      }

      setShowAdjustModal(false);
      fetchInventory();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingAdjust(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white mb-1">إدارة وتقييم المخزون</h1>
        <p className="text-xs text-gray-400">متابعة الكميات، تقييم المخزون المالي، وتعديلات الجرد</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metric Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">إجمالي قيمة التكلفة</span>
            <p className="text-2xl font-bold text-white">{summary.totalCostValuation.toLocaleString('ar-EG')} ج.م</p>
            <span className="text-[11px] text-gray-500 font-medium">رأس المال المستثمر بالمخزون</span>
          </div>

          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">القيمة البيعية المتوقعة</span>
            <p className="text-2xl font-bold text-emerald-400">{summary.totalRetailValuation.toLocaleString('ar-EG')} ج.م</p>
            <span className="text-[11px] text-emerald-500 font-medium">إجمالي الإيراد عند بيع المخزون</span>
          </div>

          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">الأرباح الإجمالية المتوقعة</span>
            <p className="text-2xl font-bold text-indigo-400">{summary.potentialProfit.toLocaleString('ar-EG')} ج.م</p>
            <span className="text-[11px] text-indigo-400 font-medium">هامش الربح الإجمالي</span>
          </div>

          <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl">
            <span className="text-xs text-gray-400 font-medium block mb-2">تنبيهات نواقص المخزون</span>
            <p className="text-2xl font-bold text-amber-400">{summary.lowStockCount} اصناف</p>
            <span className="text-[11px] text-amber-500 font-medium">كمية 5 أو أقل بالمخزن</span>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-800">
        <button
          onClick={() => setActiveTab('levels')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'levels'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>أرصدة المخزون الحالية ({inventoryData.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('movements')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'movements'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span>سجل حركات وتعديلات المخزون ({movements.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center text-gray-400 text-xs items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
          <span>جاري تحميل بيانات المخزون...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: CURRENT STOCK LEVELS */}
          {activeTab === 'levels' && (
            <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs text-gray-300">
                  <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">المنتج / الاصنف</th>
                      <th className="py-3.5 px-4 font-semibold">الفرع</th>
                      <th className="py-3.5 px-4 font-semibold">المقاس / اللون / الخامة</th>
                      <th className="py-3.5 px-4 font-semibold">تكلفتها الإجمالية</th>
                      <th className="py-3.5 px-4 font-semibold">الكمية الحالية</th>
                      <th className="py-3.5 px-4 font-semibold">حالة المخزون</th>
                      <th className="py-3.5 px-4 font-semibold">تعديل جرد</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60">
                    {inventoryData.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-gray-500">
                          لا يوجد رصيد مخزون مسجل حالياً.
                        </td>
                      </tr>
                    ) : (
                      inventoryData.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-800/30 transition-all">
                          <td className="py-4 px-4 font-medium text-white">
                            <div>
                              <p className="font-bold text-white">{item.productName}</p>
                              <p className="text-[10px] text-gray-500 font-mono">SKU: {item.sku}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-400">{item.branchName}</td>
                          <td className="py-4 px-4 text-gray-400">
                            <span className="text-[11px] bg-gray-950 border border-gray-800 px-2 py-0.5 rounded">
                              {[item.size, item.color, item.material].filter(Boolean).join(' / ') || 'افتراضي'}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-bold text-gray-300">
                            {(item.quantity * item.costPrice).toFixed(2)} ج.م
                          </td>
                          <td className="py-4 px-4 font-bold text-white text-sm">
                            {item.quantity} {item.unit}
                          </td>
                          <td className="py-4 px-4">
                            {item.stockStatus === 'IN_STOCK' && (
                              <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                <CheckCircle2 className="w-3 h-3" /> متوفر
                              </span>
                            )}
                            {item.stockStatus === 'LOW_STOCK' && (
                              <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                <AlertTriangle className="w-3 h-3" /> مخزون منخفض
                              </span>
                            )}
                            {item.stockStatus === 'OUT_OF_STOCK' && (
                              <span className="inline-flex items-center gap-1 text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                <XCircle className="w-3 h-3" /> نفذت الكمية
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            {hasPermission('UPDATE', 'inventory') && (
                              <button
                                onClick={() => openAdjustModal(item)}
                                className="p-2 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-all flex items-center gap-1 text-[11px] font-semibold"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>تعديل</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: INVENTORY MOVEMENTS AUDIT LOGS */}
          {activeTab === 'movements' && (
            <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs text-gray-300">
                  <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">التاريخ والتوقيت</th>
                      <th className="py-3.5 px-4 font-semibold">المنتج</th>
                      <th className="py-3.5 px-4 font-semibold">نوع الحركة</th>
                      <th className="py-3.5 px-4 font-semibold">الكمية المعدلة</th>
                      <th className="py-3.5 px-4 font-semibold">السبب والبيانات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60">
                    {movements.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-gray-500">
                          لا توجد حركات مخزنية مسجلة.
                        </td>
                      </tr>
                    ) : (
                      movements.map((mov) => (
                        <tr key={mov.id} className="hover:bg-gray-800/30 transition-all">
                          <td className="py-4 px-4 text-gray-400 font-mono text-[11px]">
                            {new Date(mov.createdAt).toLocaleString('ar-EG')}
                          </td>
                          <td className="py-4 px-4 font-bold text-white">
                            {mov.productVariant?.product?.name} ({mov.productVariant?.sku})
                          </td>
                          <td className="py-4 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              {mov.type}
                            </span>
                          </td>
                          <td
                            className={`py-4 px-4 font-bold text-sm ${
                              parseFloat(mov.quantity) > 0 ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {parseFloat(mov.quantity) > 0 ? `+${mov.quantity}` : mov.quantity}
                          </td>
                          <td className="py-4 px-4 text-gray-400">{mov.reason || 'بدون ملاحظات'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* ADJUSTMENT MODAL */}
      {showAdjustModal && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-white">تعديل رصيد المخزون والجرد</h2>
            <p className="text-xs text-gray-400">
              المنتج: <strong className="text-white">{selectedItem.productName}</strong> ({selectedItem.sku})
            </p>

            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">الكمية الحالية</label>
                <input
                  type="text"
                  disabled
                  value={`${selectedItem.quantity} ${selectedItem.unit}`}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">الكمية الفعلية الجديدة *</label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white font-bold text-indigo-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">سبب التعديل</label>
                <select
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="ADJUSTMENT">تعديل جرد عادي (Adjustment)</option>
                  <option value="DAMAGED">هالك / تالف / مفقود (Damaged Stock)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">ملاحظات والتفاصيل</label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="سبب تعديل الرصيد..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submittingAdjust}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  {submittingAdjust ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>حفظ وتحديث الجرد</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
