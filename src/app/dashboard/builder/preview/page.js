'use client';

import { useState } from 'react';
import { Monitor, Tablet, Smartphone, ArrowRight, Eye } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StorefrontRenderer } from '@/components/builder/StorefrontRenderer';

const VIEWPORTS = [
  { id: 'desktop', label: 'سطح المكتب', icon: Monitor, widthClass: 'w-full' },
  { id: 'tablet', label: 'تابلت', icon: Tablet, widthClass: 'max-w-2xl' },
  { id: 'mobile', label: 'موبايل', icon: Smartphone, widthClass: 'max-w-sm' },
];

export default function BuilderPreviewPage() {
  const { activeStore, storeSchema, products, categories } = useMerchant();
  const [viewport, setViewport] = useState('desktop');

  const activeViewport = VIEWPORTS.find((v) => v.id === viewport) || VIEWPORTS[0];

  return (
    <div className="space-y-4">
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Badge tone="amber">
            <Eye className="w-3.5 h-3.5" />
            معاينة قبل النشر (غير منشور)
          </Badge>
          <span className="text-xs text-slate-500 hidden sm:inline">
            {activeStore.subdomain}.rawaj.eg
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          {VIEWPORTS.map((vp) => {
            const Icon = vp.icon;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => setViewport(vp.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  viewport === vp.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {vp.label}
              </button>
            );
          })}
        </div>

        <Button href="/dashboard/builder/editor" variant="primary" size="sm">
          <ArrowRight className="w-4 h-4" />
          العودة للمحرر
        </Button>
      </Card>

      <div className="py-4 flex justify-center">
        <div
          className={`${activeViewport.widthClass} w-full transition-all duration-300 rounded-3xl border-4 border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden`}
        >
          <StorefrontRenderer
            store={activeStore}
            schema={storeSchema}
            products={products}
            categories={categories}
            isEditingMode={false}
          />
        </div>
      </div>
    </div>
  );
}
