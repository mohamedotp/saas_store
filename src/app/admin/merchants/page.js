'use client';

import { useState, useMemo } from 'react';
import { Search, Eye, ShieldBan, ShieldCheck } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function AdminMerchantsPage() {
  const { merchants, toggleMerchantStatus } = useAdmin();
  const [search, setSearch] = useState('');
  const [selectedMerchant, setSelectedMerchant] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return merchants;
    return merchants.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        m.city.toLowerCase().includes(q)
    );
  }, [merchants, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">إدارة التجار</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          عرض حسابات التجار، تفاصيل الاشتراك، وتفعيل أو إيقاف الحسابات
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم، البريد، الهاتف، أو المدينة..."
          className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">التاجر</th>
                <th className="py-3.5 px-4 font-bold">المحافظة</th>
                <th className="py-3.5 px-4 font-bold">المتاجر</th>
                <th className="py-3.5 px-4 font-bold">الباقة</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
                <th className="py-3.5 px-4 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{m.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {m.email} • {m.phone}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">{m.city}</td>
                  <td className="py-3.5 px-4 font-bold">{m.storesCount}</td>
                  <td className="py-3.5 px-4">
                    <Badge tone="blue">{m.plan}</Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge tone={m.status === 'active' ? 'emerald' : 'amber'}>
                      {m.status === 'active' ? 'نشط' : 'موقوف'}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedMerchant(m)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        التفاصيل
                      </Button>
                      <Button
                        variant={m.status === 'active' ? 'ghost' : 'primary'}
                        size="sm"
                        onClick={() => toggleMerchantStatus(m.id)}
                      >
                        {m.status === 'active' ? (
                          <>
                            <ShieldBan className="w-3.5 h-3.5 text-rose-500" />
                            إيقاف
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5" />
                            تفعيل
                          </>
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(selectedMerchant)}
        onClose={() => setSelectedMerchant(null)}
        title={selectedMerchant ? `ملف التاجر: ${selectedMerchant.name}` : ''}
        maxWidth="max-w-md"
      >
        {selectedMerchant && (
          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">البريد الإلكتروني:</span>
                <strong>{selectedMerchant.email}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">رقم الهاتف:</span>
                <strong>{selectedMerchant.phone}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">تاريخ الانضمام:</span>
                <strong>{selectedMerchant.joinedAt}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">إجمالي المدفوعات:</span>
                <strong className="text-indigo-600">{selectedMerchant.totalPaid} ج.م</strong>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setSelectedMerchant(null)}>
                إغلاق
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
