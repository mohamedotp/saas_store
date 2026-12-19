'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Wallet,
  Plus,
  DollarSign,
  Tag,
  Calendar,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function ExpensesPage() {
  const { hasPermission } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add expense modal state
  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState('إيجار');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchExpenses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/expenses');
      const json = await res.json();
      if (json.success) {
        setExpenses(json.data.expenses);
        setTotalExpenses(json.data.totalExpenses);
      } else {
        setError(json.error?.message || 'تعذر تحميل المصروفات');
      }
    } catch (err) {
      console.error('Fetch expenses error:', err);
      setError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          amount: parseFloat(amount),
          note: note || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر إضافة المصروف');
      }

      setShowModal(false);
      setAmount('');
      setNote('');
      fetchExpenses();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">إدارة المصروفات والنفقات التشغيلية</h1>
          <p className="text-xs text-gray-400">سجل الإيجارات، الكهرباء، المرتبات، والتكاليف التشغيلية</p>
        </div>

        {hasPermission('CREATE', 'expenses') && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل مصروف جديد</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Expense Summary KPI */}
      <div className="bg-gray-900/80 border border-gray-800 p-5 rounded-2xl max-w-md">
        <span className="text-xs text-gray-400 font-medium block mb-2">إجمالي النفقات والمصروفات المسجلة</span>
        <p className="text-3xl font-extrabold text-red-400">{totalExpenses.toLocaleString('ar-EG')} ج.م</p>
        <span className="text-[11px] text-gray-500 font-medium">{expenses.length} عملية صرف</span>
      </div>

      {/* Expenses Table */}
      <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 flex justify-center text-gray-400 text-xs items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
            <span>جاري تحميل المصروفات...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs text-gray-300">
              <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">بند المصروف</th>
                  <th className="py-3.5 px-4 font-semibold">المبلغ (ج.م)</th>
                  <th className="py-3.5 px-4 font-semibold">الملاحظات</th>
                  <th className="py-3.5 px-4 font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-500">
                      لا توجد مصروفات مسجلة حتى الآن.
                    </td>
                  </tr>
                ) : (
                  expenses.map((e) => (
                    <tr key={e.id} className="hover:bg-gray-800/30 transition-all">
                      <td className="py-4 px-4 font-bold text-white">
                        <span className="inline-flex items-center gap-1.5 text-[11px] bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-0.5 rounded-full">
                          <Tag className="w-3 h-3" /> {e.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-bold text-red-400 text-sm">
                        {parseFloat(e.amount).toFixed(2)} ج.م
                      </td>
                      <td className="py-4 px-4 text-gray-400">{e.note || 'بدون ملاحظات'}</td>
                      <td className="py-4 px-4 text-gray-500 text-[11px]">
                        {new Date(e.createdAt).toLocaleString('ar-EG')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD EXPENSE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-white">تسجيل مصروف جديد</h2>

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">بند المصروف *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="إيجار">إيجار المحل / المخزن (Rent)</option>
                  <option value="كهرباء ومرافق">كهرباء ومياه ومرافق (Utilities)</option>
                  <option value="مرتبات وعمالة">مرتبات ومكافآت عمالة (Salaries)</option>
                  <option value="تغليف واكياس">أكياس ومواد تغليف (Packaging)</option>
                  <option value="دعاية وتسويق">دعاية وإعلانات (Marketing)</option>
                  <option value="صيانة">صيانة وتجديدات (Maintenance)</option>
                  <option value="مصروفات أخرى">مصروفات أخرى (Other)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">المبلغ (ج.م) *</label>
                <input
                  type="number"
                  required
                  min={0.01}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="500"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">البيان والملاحظات</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="فاتورة كهرباء شهر أغسطس..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>حفظ المصروف</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
