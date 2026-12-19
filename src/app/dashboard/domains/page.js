'use client';

import { useState } from 'react';
import { Globe, CheckCircle2, Clock, Plus, Lock } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function DomainsPage() {
  const { activeStore, updateActiveStore, canUseFeature, planConfig } = useMerchant();
  const customDomainAllowed = canUseFeature('customDomain');
  const [subdomain, setSubdomain] = useState(activeStore.subdomain || '');
  const [customDomain, setCustomDomain] = useState(activeStore.customDomain || '');
  const [verified, setVerified] = useState(Boolean(activeStore.customDomain));
  const [msg, setMsg] = useState('');

  const handleSaveSubdomain = (e) => {
    e.preventDefault();
    updateActiveStore({ subdomain });
    setMsg('تم تحديث النطاق الفرعي بنجاح.');
    setTimeout(() => setMsg(''), 3000);
  };

  const handleConnectCustom = (e) => {
    e.preventDefault();
    if (!customDomain.trim()) return;
    updateActiveStore({ customDomain: customDomain.trim() });
    setVerified(true);
    setMsg('تم ربط الدومين الخاص والتحقق من سجلات DNS بنجاح (وضع تجريبي).');
    setTimeout(() => setMsg(''), 3500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">النطاقات (Domains)</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          إدارة النطاق الفرعي المجاني وربط الدومين الخاص بعلامتك التجارية
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>{msg}</span>
        </div>
      )}

      {/* Subdomain */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              النطاق الفرعي المجاني
            </h2>
          </div>
          <Badge tone="emerald">نشط ومؤمن SSL</Badge>
        </div>

        <form onSubmit={handleSaveSubdomain} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden" dir="ltr">
            <input
              type="text"
              value={subdomain}
              onChange={(e) =>
                setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
              }
              className="flex-1 px-4 py-2.5 bg-transparent text-sm focus:outline-none"
            />
            <span className="px-3 py-2.5 text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700">
              .rawaj.eg
            </span>
          </div>
          <Button type="submit" variant="outline">
            تحديث الرابط
          </Button>
        </form>
      </Card>

      {/* Custom Domain */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              ربط دومين خاص (Custom Domain)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              مثال: yourstore.com أو mystore.eg
            </p>
          </div>
          <Badge tone={verified ? 'emerald' : 'amber'}>
            {verified ? (
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> متصل ومُفعل
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> بانتظار الربط
              </span>
            )}
          </Badge>
        </div>

        {!customDomainAllowed ? (
          <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
              <Lock className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">ربط الدومين الخاص غير متاح في باقة {planConfig.name}</p>
                <p className="opacity-85 mt-0.5">
                  قم بالترقية إلى باقة البداية (299 ج.م/شهر) أو أعلى لربط دومينك الخاص.
                </p>
              </div>
            </div>
            <Button href="/dashboard/subscription" variant="primary" size="sm">
              ترقية الباقة الآن
            </Button>
          </div>
        ) : (
          <form onSubmit={handleConnectCustom} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              dir="ltr"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="www.yourbrand.com"
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <Button type="submit" variant="primary">
              <Plus className="w-4 h-4" />
              ربط والتحقق
            </Button>
          </form>
        )}

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
          <p className="font-bold text-slate-900 dark:text-white">إعدادات DNS المطلوبة:</p>
          <div className="grid grid-cols-3 gap-2 font-mono text-[11px] bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800" dir="ltr">
            <span>Type: CNAME</span>
            <span>Name: www</span>
            <span>Value: shops.rawaj.eg</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
