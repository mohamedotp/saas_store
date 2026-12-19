'use client';

import { useState } from 'react';
import { CreditCard, Banknote, Info, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const INITIAL_GATEWAYS = [
  {
    id: 'vodafone-cash',
    name: 'فودافون كاش والمحافظ الإلكترونية',
    desc: 'استقبال المدفوعات عبر محافظ المحمول في مصر (Demo).',
    connected: true,
  },
  {
    id: 'instapay',
    name: 'إنستاباي (InstaPay)',
    desc: 'تحويلات بنكية لحظية عبر شبكة إنستاباي (Demo).',
    connected: false,
  },
  {
    id: 'paymob',
    name: 'بطاقات Visa / Mastercard (Paymob)',
    desc: 'الدفع بالبطاقات البنكية أونلاين (Demo).',
    connected: false,
  },
];

export default function PaymentsPage() {
  const [codEnabled, setCodEnabled] = useState(true);
  const [codFee, setCodFee] = useState('10');
  const [gateways, setGateways] = useState(INITIAL_GATEWAYS);
  const [saved, setSaved] = useState(false);

  const toggleGateway = (id) => {
    setGateways((prev) =>
      prev.map((g) => (g.id === id ? { ...g, connected: !g.connected } : g))
    );
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">بوابات الدفع</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          إدارة الدفع عند الاستلام وإعدادات بوابات الدفع الإلكتروني
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>تم حفظ إعدادات الدفع بنجاح.</span>
        </div>
      )}

      {/* Cash on Delivery */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Banknote className="w-5 h-5 text-emerald-600" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                الدفع عند الاستلام (COD)
              </h2>
              <p className="text-xs text-slate-500">الوسيلة الأكثر طلباً في السوق المصري</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCodEnabled((p) => !p)}
            className="cursor-pointer"
          >
            <Badge tone={codEnabled ? 'emerald' : 'slate'}>
              {codEnabled ? 'مفعل' : 'معطل'}
            </Badge>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold mb-1">رسوم إضافية للدفع عند الاستلام (ج.م)</label>
            <input
              type="number"
              min="0"
              value={codFee}
              onChange={(e) => setCodFee(e.target.value)}
              className="w-44 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2500);
            }}
          >
            حفظ الإعداد
          </Button>
        </div>
      </Card>

      {/* Online Payment Providers (Demo) */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              بوابات الدفع الإلكتروني
            </h2>
          </div>
          <Badge tone="amber">تكامل تجريبي (Demo)</Badge>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
          <Info className="w-4 h-4 shrink-0" />
          <span>
            هذه البوابات غير متصلة فعلياً ببوابات دفع حية حالياً؛ التفعيل هنا يوضح حالة الربط التجريبية (Demo Integration) فقط.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {gateways.map((gw) => (
            <div
              key={gw.id}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {gw.name}
                  </h3>
                  <Badge tone={gw.connected ? 'emerald' : 'slate'}>
                    {gw.connected ? 'متصل (Demo)' : 'غير متصل'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">{gw.desc}</p>
              </div>
              <Button
                variant={gw.connected ? 'outline' : 'primary'}
                size="sm"
                onClick={() => toggleGateway(gw.id)}
              >
                {gw.connected ? 'إيقاف الوضع التجريبي' : 'ربط تجريبي (Demo)'}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
