'use client';

import { useState } from 'react';
import { Truck, Plus, CheckCircle2, Info } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const PROVIDERS = [
  { id: 'bosta', name: 'بوسطة (Bosta)', desc: 'تغطية شاملة لمحافظات مصر والتحصيل السريع', connected: true },
  { id: 'aramex', name: 'أرامكس (Aramex)', desc: 'شحن محلي ودولي موثوق', connected: false },
  { id: 'mylerz', name: 'مايلرز (Mylerz)', desc: 'توصيل في نفس اليوم بالقاهرة الكبرى', connected: false },
];

export default function ShippingPage() {
  const { shippingZones, updateShippingZones } = useMerchant();
  const [providers, setProviders] = useState(PROVIDERS);
  const [newZone, setNewZone] = useState({ name: '', fee: '', eta: '2 - 3 أيام' });
  const [savedMsg, setSavedMsg] = useState('');

  const handleZoneFeeChange = (id, fee) => {
    updateShippingZones(
      shippingZones.map((z) => (z.id === id ? { ...z, fee: Number(fee) || 0 } : z))
    );
  };

  const handleToggleZone = (id) => {
    updateShippingZones(
      shippingZones.map((z) => (z.id === id ? { ...z, active: !z.active } : z))
    );
  };

  const handleAddZone = (e) => {
    e.preventDefault();
    if (!newZone.name.trim()) return;
    updateShippingZones([
      ...shippingZones,
      {
        id: `zone-${Date.now()}`,
        name: newZone.name.trim(),
        fee: Number(newZone.fee) || 60,
        eta: newZone.eta,
        active: true,
      },
    ]);
    setNewZone({ name: '', fee: '', eta: '2 - 3 أيام' });
    setSavedMsg('تمت إضافة منطقة الشحن بنجاح.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const toggleProvider = (id) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, connected: !p.connected } : p))
    );
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          الشحن والتوصيل
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          تحديد مناطق الشحن، الرسوم بالجنيه المصري، وتهيئة شركات الشحن
        </p>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Shipping Zones */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            مناطق وأسعار الشحن
          </h2>
        </div>

        <div className="space-y-3">
          {shippingZones.map((zone) => (
            <div
              key={zone.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
            >
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{zone.name}</p>
                <p className="text-xs text-slate-500">مدة التوصيل: {zone.eta}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="0"
                    value={zone.fee}
                    onChange={(e) => handleZoneFeeChange(zone.id, e.target.value)}
                    className="w-24 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-center"
                  />
                  <span className="text-xs font-bold text-slate-500">ج.م</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleZone(zone.id)}
                  className="cursor-pointer"
                >
                  <Badge tone={zone.active ? 'emerald' : 'slate'}>
                    {zone.active ? 'مفعل' : 'معطل'}
                  </Badge>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Zone */}
        <form onSubmit={handleAddZone} className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="اسم المنطقة / المحافظة"
            value={newZone.name}
            onChange={(e) => setNewZone({ ...newZone, name: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="number"
            placeholder="الرسوم (ج.م)"
            value={newZone.fee}
            onChange={(e) => setNewZone({ ...newZone, fee: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <Button type="submit" variant="outline">
            <Plus className="w-4 h-4" />
            إضافة منطقة
          </Button>
        </form>
      </Card>

      {/* Shipping Providers (Demo) */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            تكامل شركات الشحن
          </h2>
          <Badge tone="amber">تكامل تجريبي (Demo)</Badge>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
          <Info className="w-4 h-4 shrink-0" />
          <span>
            الربط مع شركات الشحن في هذه المرحلة يعمل كمحاكاة تجريبية (Demo) لحين إدخال مفاتيح API الإنتاجية.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {providers.map((prov) => (
            <div
              key={prov.id}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {prov.name}
                  </h3>
                  <Badge tone={prov.connected ? 'emerald' : 'slate'}>
                    {prov.connected ? 'متصل (Demo)' : 'غير متصل'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">{prov.desc}</p>
              </div>
              <Button
                variant={prov.connected ? 'outline' : 'primary'}
                size="sm"
                onClick={() => toggleProvider(prov.id)}
              >
                {prov.connected ? 'فصل التكامل التجريبي' : 'تفعيل التكامل (Demo)'}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
