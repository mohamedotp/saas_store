'use client';

import { useState } from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const STATUS_META = {
  completed: { label: 'مكتمل', tone: 'emerald' },
  failed: { label: 'فشل', tone: 'amber' },
  refunded: { label: 'مسترد', tone: 'slate' },
};

export default function AdminPaymentsPage() {
  const { payments, refundPayment } = useAdmin();
  const [notice, setNotice] = useState('');

  const handleRefund = (id) => {
    refundPayment(id);
    setNotice(`تم تنفيذ طلب الاسترداد للمعاملة ${id} (وضع تجريبي).`);
    setTimeout(() => setNotice(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          المدفوعات والاسترداد
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          سجل معاملات الاشتراكات، مزودي الدفع (Demo)، وإدارة طلبات الاسترداد
        </p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notice}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">رقم المعاملة</th>
                <th className="py-3.5 px-4 font-bold">التاجر</th>
                <th className="py-3.5 px-4 font-bold">الباقة</th>
                <th className="py-3.5 px-4 font-bold">مزود الدفع</th>
                <th className="py-3.5 px-4 font-bold">المبلغ</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
                <th className="py-3.5 px-4 font-bold">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {payments.map((txn) => {
                const meta = STATUS_META[txn.status] || STATUS_META.completed;
                return (
                  <tr key={txn.id}>
                    <td className="py-3.5 px-4 font-mono font-bold">{txn.id}</td>
                    <td className="py-3.5 px-4 font-bold">{txn.merchantName}</td>
                    <td className="py-3.5 px-4">{txn.planName}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">{txn.provider}</td>
                    <td className="py-3.5 px-4 font-extrabold">{txn.amount} ج.م</td>
                    <td className="py-3.5 px-4">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      {txn.status === 'completed' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRefund(txn.id)}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          استرداد
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
