'use client';

import { useState, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Eye,
  Pencil,
  Save,
  CheckCircle2,
  Palette,
  Layout,
  Sliders,
} from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StorefrontRenderer } from '@/components/builder/StorefrontRenderer';

const SECTION_TEMPLATES = [
  {
    type: 'hero',
    label: 'قسم رئيسي (Hero)',
    data: {
      badge: 'عرض خاص',
      title: 'عنوان رئيسي جديد لمتجرك',
      subtitle: 'وصف قصير يجذب العملاء لاستكشاف المنتجات.',
      ctaText: 'تسوق الآن',
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80',
    },
  },
  {
    type: 'categories_grid',
    label: 'شبكة التصنيفات',
    data: { title: 'الأقسام الرئيسية', subtitle: 'تصفح منتجاتنا حسب الفئة' },
  },
  {
    type: 'featured_products',
    label: 'منتجات مميزة',
    data: { title: 'اختياراتنا لك', subtitle: 'أفضل المنتجات تقييماً', limit: 4 },
  },
  {
    type: 'promo_banner',
    label: 'بانر ترويجي',
    data: {
      title: 'توصيل مجاني لفترة محدودة',
      subtitle: 'على جميع الطلبات فوق 1,000 ج.م',
      ctaText: 'اطلب الآن',
    },
  },
];

export default function VisualEditorPage() {
  const { activeStore, storeSchema, updateStoreSchema, products, categories } = useMerchant();
  const [mode, setMode] = useState('edit'); // 'edit' | 'preview'
  const [activeTab, setActiveTab] = useState('sections'); // 'sections' | 'theme' | 'header_footer'
  const [selectedSectionId, setSelectedSectionId] = useState(
    storeSchema.sections[0]?.id || null
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const sectionCounterRef = useRef(100);

  const selectedSection =
    storeSchema.sections.find((s) => s.id === selectedSectionId) || null;

  const moveSection = (index, direction) => {
    const next = [...storeSchema.sections];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    updateStoreSchema({ sections: next });
  };

  const addSection = (tpl) => {
    sectionCounterRef.current += 1;
    const newSec = {
      id: `sec-${sectionCounterRef.current}`,
      type: tpl.type,
      label: tpl.label,
      visible: true,
      data: { ...tpl.data },
    };
    updateStoreSchema({ sections: [...storeSchema.sections, newSec] });
    setSelectedSectionId(newSec.id);
  };

  const removeSection = (id) => {
    const remaining = storeSchema.sections.filter((s) => s.id !== id);
    updateStoreSchema({ sections: remaining });
    if (selectedSectionId === id) {
      setSelectedSectionId(remaining[0]?.id || null);
    }
  };

  const updateSectionData = (id, key, value) => {
    updateStoreSchema({
      sections: storeSchema.sections.map((s) =>
        s.id === id ? { ...s, data: { ...s.data, [key]: value } } : s
      ),
    });
  };

  const handleSave = () => {
    try {
      localStorage.setItem('rawaj_store_schema_v1', JSON.stringify(storeSchema));
    } catch {
      // Ignore
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Editor Top Toolbar */}
      <Card className="p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'edit'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              وضع التحرير
            </button>
            <button
              type="button"
              onClick={() => setMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'preview'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              وضع المعاينة
            </button>
          </div>

          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
              تم الحفظ
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button href="/dashboard/builder/preview" variant="outline" size="sm">
            <Eye className="w-4 h-4" />
            معاينة الشاشات
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            <Save className="w-4 h-4" />
            حفظ التغييرات
          </Button>
        </div>
      </Card>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sidebar Controls (Visible in Edit Mode) */}
        {mode === 'edit' && (
          <Card className="lg:col-span-4 p-4 space-y-4">
            {/* Control Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('sections')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'sections'
                    ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <Layout className="w-3.5 h-3.5" />
                الأقسام
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('theme')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'theme'
                    ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                الألوان
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('header_footer')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer ${
                  activeTab === 'header_footer'
                    ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                الرأس والتذييل
              </button>
            </div>

            {activeTab === 'sections' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                    أقسام الصفحة الرئيسية (JSON)
                  </p>
                  {storeSchema.sections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      onClick={() => setSelectedSectionId(sec.id)}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        selectedSectionId === sec.id
                          ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/10'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <span className="text-xs font-bold truncate">{sec.label}</span>
                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                          title="تحريك لأعلى"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                          title="تحريك لأسفل"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(sec.id)}
                          className="p-1 rounded text-rose-500 hover:bg-rose-50 cursor-pointer"
                          title="حذف القسم"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Section */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-500 mb-2">إضافة قسم جديد:</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SECTION_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.type}
                        type="button"
                        onClick={() => addSection(tpl)}
                        className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-[11px] font-bold hover:border-emerald-500 hover:text-emerald-600 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Section Properties */}
                {selectedSection && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      تحرير: {selectedSection.label}
                    </p>
                    {selectedSection.data.title !== undefined && (
                      <div>
                        <label className="block text-[11px] font-bold mb-1">العنوان</label>
                        <input
                          type="text"
                          value={selectedSection.data.title}
                          onChange={(e) =>
                            updateSectionData(selectedSection.id, 'title', e.target.value)
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                        />
                      </div>
                    )}
                    {selectedSection.data.subtitle !== undefined && (
                      <div>
                        <label className="block text-[11px] font-bold mb-1">الوصف</label>
                        <textarea
                          rows={2}
                          value={selectedSection.data.subtitle}
                          onChange={(e) =>
                            updateSectionData(selectedSection.id, 'subtitle', e.target.value)
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                        />
                      </div>
                    )}
                    {selectedSection.data.ctaText !== undefined && (
                      <div>
                        <label className="block text-[11px] font-bold mb-1">نص الزر</label>
                        <input
                          type="text"
                          value={selectedSection.data.ctaText}
                          onChange={(e) =>
                            updateSectionData(selectedSection.id, 'ctaText', e.target.value)
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                        />
                      </div>
                    )}
                    {selectedSection.data.imageUrl !== undefined && (
                      <div>
                        <label className="block text-[11px] font-bold mb-1">رابط الصورة</label>
                        <input
                          type="url"
                          value={selectedSection.data.imageUrl}
                          onChange={(e) =>
                            updateSectionData(selectedSection.id, 'imageUrl', e.target.value)
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'theme' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5">اللون الأساسي</label>
                  <input
                    type="color"
                    value={storeSchema.colors.primary}
                    onChange={(e) =>
                      updateStoreSchema({
                        colors: { ...storeSchema.colors, primary: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5">اللون الثانوي</label>
                  <input
                    type="color"
                    value={storeSchema.colors.secondary}
                    onChange={(e) =>
                      updateStoreSchema({
                        colors: { ...storeSchema.colors, secondary: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5">الخط</label>
                  <select
                    value={storeSchema.font}
                    onChange={(e) => updateStoreSchema({ font: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <option value="IBM Plex Sans Arabic">IBM Plex Sans Arabic</option>
                    <option value="Cairo">Cairo</option>
                    <option value="Tajawal">Tajawal</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'header_footer' && (
              <div className="space-y-4 text-xs">
                <label className="flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={storeSchema.header.showAnnouncement}
                    onChange={(e) =>
                      updateStoreSchema({
                        header: { ...storeSchema.header, showAnnouncement: e.target.checked },
                      })
                    }
                  />
                  <span>إظهار شريط الإعلانات العلوي</span>
                </label>
                <input
                  type="text"
                  value={storeSchema.header.announcementText}
                  onChange={(e) =>
                    updateStoreSchema({
                      header: { ...storeSchema.header, announcementText: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                <label className="flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={storeSchema.header.showSearch}
                    onChange={(e) =>
                      updateStoreSchema({
                        header: { ...storeSchema.header, showSearch: e.target.checked },
                      })
                    }
                  />
                  <span>إظهار أيقونة البحث في الهيدر</span>
                </label>
                <div>
                  <label className="block font-bold mb-1">نص الفوتر</label>
                  <textarea
                    rows={2}
                    value={storeSchema.footer.aboutText}
                    onChange={(e) =>
                      updateStoreSchema({
                        footer: { ...storeSchema.footer, aboutText: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Live Storefront Canvas */}
        <div className={mode === 'edit' ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg">
            <StorefrontRenderer
              store={activeStore}
              schema={storeSchema}
              products={products}
              categories={categories}
              isEditingMode={mode === 'edit'}
              selectedSectionId={selectedSectionId}
              onSelectSection={(id) => {
                setSelectedSectionId(id);
                setActiveTab('sections');
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
