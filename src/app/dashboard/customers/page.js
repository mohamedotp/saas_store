'use client';

import { useState, useMemo } from 'react';
import { Search, History, Phone, Mail } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export default function CustomersPage() {
  const { customers, orders } = useMerchant();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerId === selectedCustomer.id || o.customerPhone === selectedCustomer.phone
    );
  }, [selectedCustomer, orders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">العملاء</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          سجل عملاء المتجر، بيانات التواصل، إجمالي الإنفاق، وسجل الطلبات
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم، الهاتف، أو المحافظة..."
          className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3.5 px-4 font-bold">العميل</th>
                <th className="py-3.5 px-4 font-bold">التواصل</th>
                <th className="py-3.5 px-4 font-bold">المحافظة</th>
                <th className="py-3.5 px-4 font-bold">عدد الطلبات</th>
                <th className="py-3.5 px-4 font-bold">إجمالي الإنفاق</th>
                <th className="py-3.5 px-4 font-bold">السجل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                    {cust.name}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{cust.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{cust.email}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">{cust.city}</td>
                  <td className="py-3.5 px-4 font-bold">{cust.ordersCount} طلبات</td>
                  <td className="py-3.5 px-4 font-extrabold text-emerald-600">
                    {cust.totalSpent.toLocaleString('en-US')} ج.م
                  </td>
                  <td className="py-3.5 px-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCustomer(cust)}
                    >
                      <History className="w-3.5 h-3.5" />
                      سجل الطلبات
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer ? `سجل طلبات: ${selectedCustomer.name}` : ''}
        subtitle={
          selectedCustomer
            ? `${selectedCustomer.phone} • إجمالي الإنفاق: ${selectedCustomer.totalSpent.toLocaleString('en-US')} ج.م`
            : ''
        }
      >
        {selectedCustomer && (
          <div className="space-y-3">
            {customerOrders.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                لا توجد طلبات مسجلة لهذا العميل حالياً.
              </p>
            ) : (
              customerOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {ord.id}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ord.date} • {ord.items.length} منتجات
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-extrabold text-emerald-600">
                      {ord.total.toLocaleString('en-US')} ج.م
                    </p>
                    <Badge tone="emerald" className="mt-1">
                      {ord.paymentMethod}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
