'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Eye, ArrowLeft } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { BUILDER_THEMES } from '@/lib/merchant-data';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { StorefrontRenderer } from '@/components/builder/StorefrontRenderer';

export default function BuilderThemesPage() {
  const router = useRouter();
  const { activeStore, storeSchema, updateStoreSchema, products, categories } = useMerchant();
  const [previewTheme, setPreviewTheme] = useState(null);

  const selectTheme = (theme) => {
    updateStoreSchema({
      themeId: theme.id,
      colors: {
        ...storeSchema.colors,
        primary: theme.primaryColor,
        secondary: theme.secondaryColor,
      },
      font: theme.font,
    });
    router.push('/dashboard/builder/editor');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            معرض قوالب المتجر
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            اختر قالباً من القطاعات الخمسة وابدأ تخصيصه في المحرر المرئي
          </p>
        </div>
        <Button href="/dashboard/builder/editor" variant="primary" size="sm">
          الانتقال للمحرر المرئي
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {BUILDER_THEMES.map((theme) => {
          const isSelected = storeSchema.themeId === theme.id;
          return (
            <Card key={theme.id} hover className="p-5 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge tone={isSelected ? 'emerald' : 'slate'}>{theme.categoryLabel}</Badge>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <Check className="w-4 h-4" /> مختار حالياً
                    </span>
                  )}
                </div>

                {/* Color Preview */}
                <div
                  className="h-28 rounded-2xl p-4 text-white flex flex-col justify-between"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  <span className="text-xs font-bold opacity-85">{theme.font}</span>
                  <span className="text-lg font-extrabold">{theme.name}</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {theme.description}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewTheme(theme)}
                  className="flex-1"
                >
                  <Eye className="w-4 h-4" />
                  معاينة
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => selectTheme(theme)}
                  className="flex-1"
                >
                  اختيار وتخصيص
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={Boolean(previewTheme)}
        onClose={() => setPreviewTheme(null)}
        title={previewTheme ? `معاينة: ${previewTheme.name}` : ''}
        maxWidth="max-w-4xl"
      >
        {previewTheme && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 overflow-hidden max-h-[65vh] overflow-y-auto">
              <StorefrontRenderer
                store={activeStore}
                schema={{
                  ...storeSchema,
                  colors: {
                    ...storeSchema.colors,
                    primary: previewTheme.primaryColor,
                    secondary: previewTheme.secondaryColor,
                  },
                  font: previewTheme.font,
                }}
                products={products}
                categories={categories}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPreviewTheme(null)}>
                إغلاق
              </Button>
              <Button variant="primary" onClick={() => selectTheme(previewTheme)}>
                تطبيق هذا القالب
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
