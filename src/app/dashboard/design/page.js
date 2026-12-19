'use client';

import { useState } from 'react';
import { Palette, CheckCircle2, Wand2 } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { BUILDER_THEMES } from '@/lib/merchant-data';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function StoreDesignPage() {
  const { storeSchema, updateStoreSchema } = useMerchant();
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">تصميم المتجر</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            تخصيص القالب، الألوان، الخطوط، وإعدادات الصفحة الرئيسية
          </p>
        </div>
        <Button href="/dashboard/builder/editor" variant="primary" size="md">
          <Wand2 className="w-4 h-4" />
          فتح المحرر المرئي الكامل
        </Button>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>تم حفظ إعدادات التصميم بنجاح!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Theme Selection */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              اختيار القالب النشط
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUILDER_THEMES.map((theme) => {
              const active = storeSchema.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    updateStoreSchema({
                      themeId: theme.id,
                      colors: {
                        ...storeSchema.colors,
                        primary: theme.primaryColor,
                        secondary: theme.secondaryColor,
                      },
                      font: theme.font,
                    })
                  }
                  className={`p-4 rounded-2xl border text-right transition-all cursor-pointer ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-500/10 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="w-6 h-6 rounded-lg"
                      style={{ backgroundColor: theme.primaryColor }}
                    />
                    <span className="text-[11px] font-bold text-slate-500">
                      {theme.categoryLabel}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {theme.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{theme.description}</p>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Colors & Typography */}
        <Card className="p-6 space-y-5">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            الألوان والخطوط
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">اللون الأساسي</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={storeSchema.colors.primary}
                  onChange={(e) =>
                    updateStoreSchema({
                      colors: { ...storeSchema.colors, primary: e.target.value },
                    })
                  }
                  className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer"
                />
                <span className="text-xs font-mono">{storeSchema.colors.primary}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">اللون الثانوي</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={storeSchema.colors.secondary}
                  onChange={(e) =>
                    updateStoreSchema({
                      colors: { ...storeSchema.colors, secondary: e.target.value },
                    })
                  }
                  className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer"
                />
                <span className="text-xs font-mono">{storeSchema.colors.secondary}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">خط المتجر</label>
              <select
                value={storeSchema.font}
                onChange={(e) => updateStoreSchema({ font: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="IBM Plex Sans Arabic">IBM Plex Sans Arabic</option>
                <option value="Cairo">Cairo</option>
                <option value="Tajawal">Tajawal</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Homepage Settings */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            إعدادات الشريط العلوي (Announcement Bar)
          </h2>
          <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={storeSchema.header.showAnnouncement}
              onChange={(e) =>
                updateStoreSchema({
                  header: { ...storeSchema.header, showAnnouncement: e.target.checked },
                })
              }
              className="w-4 h-4 rounded text-emerald-600"
            />
            <span>إظهار شريط الإعلانات العلوي بالمتجر</span>
          </label>
          <input
            type="text"
            value={storeSchema.header.announcementText}
            onChange={(e) =>
              updateStoreSchema({
                header: { ...storeSchema.header, announcementText: e.target.value },
              })
            }
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </Card>

        <Button type="submit" variant="primary" size="lg">
          حفظ إعدادات التصميم
        </Button>
      </form>
    </div>
  );
}
