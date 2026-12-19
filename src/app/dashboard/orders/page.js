'use client';

import { useState, useMemo } from 'react';
import { Search, Eye, Printer } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';

const ORDER_STATUS = {
  pending: { label: 'قيد المراجعة', tone: 'amber' },
  confirmed: { label: 'تم التأكيد', tone: 'blue' },
  shipped: { label: 'تم الشحن', tone: 'emerald' },
  delivered: { label: 'تم التسليم', tone: 'emerald' },
  cancelled: { label: 'ملغي', tone: 'slate' },
};

const PAYMENT_STATUS = {
  pending: { label: 'عند الاستلام / معلق', tone: 'amber' },
  paid: { label: 'مدفوع', tone: 'emerald' },
};

const SHIPPING_STATUS = {
  pending: 'بانتظار التجهيز',
  processing: 'جاري التجهيز',
  shipped: 'مع شركة الشحن',
  delivered: 'تم التوصيل',
};

export default function OrdersPage() {
  const { orders, updateOrderStatus, activeStore } = useMerchant();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q);
      return matchStatus && matchSearch;
    });
  }, [orders, search, statusFilter]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">الطلبات</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          متابعة طلبات العملاء، تحديث حالات الدفع والشحن، وطباعة الفواتير
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'pending', label: 'قيد المراجعة' },
            { id: 'confirmed', label: 'تم التأكيد' },
            { id: 'shipped', label: 'تم الشحن' },
            { id: 'delivered', label: 'تم التسليم' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="لا توجد طلبات مطابقة"
          description="جرّب تغيير حالة الفلترة أو البحث برقم طلب آخر."
          actionLabel="عرض كل الطلبات"
          onAction={() => {
            setSearch('');
            setStatusFilter('all');
          }}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3.5 px-4 font-bold">رقم الطلب</th>
                  <th className="py-3.5 px-4 font-bold">العميل</th>
                  <th className="py-3.5 px-4 font-bold">التاريخ</th>
                  <th className="py-3.5 px-4 font-bold">الدفع</th>
                  <th className="py-3.5 px-4 font-bold">الشحن</th>
                  <th className="py-3.5 px-4 font-bold">الإجمالي</th>
                  <th className="py-3.5 px-4 font-bold">الحالة</th>
                  <th className="py-3.5 px-4 font-bold">التفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((order) => {
                  const sMeta = ORDER_STATUS[order.status] || ORDER_STATUS.pending;
                  const pMeta = PAYMENT_STATUS[order.paymentStatus] || PAYMENT_STATUS.pending;
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">
                        {order.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {order.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500">{order.city}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{order.date}</td>
                      <td className="py-3.5 px-4">
                        <Badge tone={pMeta.tone}>{pMeta.label}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {SHIPPING_STATUS[order.shippingStatus] || order.shippingStatus}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">
                        {order.total.toLocaleString('en-US')} ج.م
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={sMeta.tone}>{sMeta.label}</Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrderId(order.id)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          عرض
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Order Details & Invoice Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? `تفاصيل الطلب ${selectedOrder.id}` : ''}
        subtitle={selectedOrder ? `تاريخ الطلب: ${selectedOrder.date} • ${activeStore.name}` : ''}
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Customer & Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
              <div className="space-y-1">
                <p className="font-bold text-slate-400">بيانات العميل</p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {selectedOrder.customerName}
                </p>
                <p className="text-slate-600 dark:text-slate-300">{selectedOrder.customerPhone}</p>
                <p className="text-slate-500">{selectedOrder.customerEmail}</p>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-400">عنوان التوصيل</p>
                <p className="font-bold text-slate-900 dark:text-white">{selectedOrder.city}</p>
                <p className="text-slate-600 dark:text-slate-300">{selectedOrder.address}</p>
                <p className="text-slate-500">طريقة الدفع: {selectedOrder.paymentMethod}</p>
              </div>
            </div>

            {/* Ordered Items */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4 font-bold">المنتج</th>
                    <th className="py-2.5 px-4 font-bold">الكمية</th>
                    <th className="py-2.5 px-4 font-bold">السعر</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                        <p className="text-[11px] text-slate-500">{item.variant}</p>
                      </td>
                      <td className="py-3 px-4 font-semibold">× {item.qty}</td>
                      <td className="py-3 px-4 font-bold">
                        {(item.price * item.qty).toLocaleString('en-US')} ج.م
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  شامل الشحن ({selectedOrder.shippingFee} ج.م)
                </span>
                <span className="text-lg font-extrabold text-emerald-600">
                  الإجمالي: {selectedOrder.total.toLocaleString('en-US')} ج.م
                </span>
              </div>
            </div>

            {/* Status Updaters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  حالة الطلب
                </label>
                <select
                  value={selectedOrder.status}
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder.id, { status: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  <option value="pending">قيد المراجعة</option>
                  <option value="confirmed">تم التأكيد</option>
                  <option value="shipped">تم الشحن</option>
                  <option value="delivered">تم التسليم</option>
                  <option value="cancelled">ملغي</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  حالة الدفع
                </label>
                <select
                  value={selectedOrder.paymentStatus}
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder.id, { paymentStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  <option value="pending">معلق / عند الاستلام</option>
                  <option value="paid">مدفوع</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  حالة الشحن
                </label>
                <select
                  value={selectedOrder.shippingStatus}
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder.id, { shippingStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  <option value="pending">بانتظار التجهيز</option>
                  <option value="processing">جاري التجهيز</option>
                  <option value="shipped">مع شركة الشحن</option>
                  <option value="delivered">تم التوصيل</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4" />
                طباعة الفاتورة
              </Button>
              <Button variant="primary" size="sm" onClick={() => setSelectedOrderId(null)}>
                إغلاق
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
