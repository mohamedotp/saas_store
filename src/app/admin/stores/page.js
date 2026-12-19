'use client';

import { useState } from 'react';
import { Eye, Store, ShieldBan, ShieldCheck } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function AdminStoresPage() {
  const { stores, toggleStoreStatus } = useAdmin();
  const [previewStore, setPreviewStore] = useState(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">إدارة المتاجر</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          مراقبة جميع المتاجر المنشأة على المنصة، ملكية التجار، المعاينة، والتفعيل أو الإيقاف
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">المتجر</th>
                <th className="py-3.5 px-4 font-bold">المالك</th>
                <th className="py-3.5 px-4 font-bold">تاريخ الإنشاء</th>
                <th className="py-3.5 px-4 font-bold">مبيعات الشهر</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
                <th className="py-3.5 px-4 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {stores.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{st.name}</p>
                    <p className="text-[11px] text-slate-500" dir="ltr">
                      {st.subdomain}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">{st.merchantName}</td>
                  <td className="py-3.5 px-4 text-slate-500">{st.createdAt}</td>
                  <td className="py-3.5 px-4 font-extrabold text-indigo-600">
                    {st.monthlyRevenue.toLocaleString('en-US')} ج.م
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge tone={st.status === 'active' ? 'emerald' : 'amber'}>
                      {st.status === 'active' ? 'نشط' : 'موقوف'}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setPreviewStore(st)}>
                        <Eye className="w-3.5 h-3.5" />
                        معاينة
                      </Button>
                      <Button
                        variant={st.status === 'active' ? 'ghost' : 'primary'}
                        size="sm"
                        onClick={() => toggleStoreStatus(st.id)}
                      >
                        {st.status === 'active' ? (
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
        open={Boolean(previewStore)}
        onClose={() => setPreviewStore(null)}
        title={previewStore ? `معاينة المتجر: ${previewStore.name}` : ''}
        subtitle={previewStore ? previewStore.subdomain : ''}
      >
        {previewStore && (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg">{previewStore.name}</h3>
                  <p className="text-xs text-slate-300">
                    {previewStore.category} • المالك: {previewStore.merchantName}
                  </p>
                </div>
              </div>
              <Badge tone={previewStore.status === 'active' ? 'emerald' : 'amber'}>
                {previewStore.status === 'active' ? 'نشط' : 'موقوف'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800">
                <p className="text-xs text-slate-500">طلبات الشهر</p>
                <p className="text-xl font-extrabold mt-1">{previewStore.monthlyOrders}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800">
                <p className="text-xs text-slate-500">المبيعات الشهرية</p>
                <p className="text-xl font-extrabold text-indigo-600 mt-1">
                  {previewStore.monthlyRevenue.toLocaleString('en-US')} ج.م
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
