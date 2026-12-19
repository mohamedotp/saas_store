'use client';

import { useState, useMemo } from 'react';
import { Eye, Search, Sparkles, ArrowLeft, ShoppingBag } from 'lucide-react';
import { STORE_TEMPLATES, TEMPLATE_CATEGORIES } from '@/lib/marketing-data';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { TemplatePreviewModal } from './TemplatePreviewModal';
import { isAuthenticated } from '@/lib/auth-service';

export function TemplateGallerySection({ enableFilters = false, limit = null }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const loggedIn = isAuthenticated();

  const filteredTemplates = useMemo(() => {
    let list = STORE_TEMPLATES;
    if (selectedCategory !== 'all') {
      list = list.filter((t) => t.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.categoryLabel.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }
    if (limit) {
      return list.slice(0, limit);
    }
    return list;
  }, [selectedCategory, searchQuery, limit]);

  return (
    <div>
      {enableFilters && (
        <div className="mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن قالب (ملابس، إلكترونيات...)"
              className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>
        </div>
      )}

      {filteredTemplates.length === 0 ? (
        <EmptyState
          title="لم نجد قوالب مطابقة لبحثك"
          description="جرّب البحث بكلمة أخرى أو تصفح جميع فئات القوالب المتاحة."
          actionLabel="عرض جميع القوالب"
          onAction={() => {
            setSelectedCategory('all');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => {
            const isDarkTheme = template.layoutStyle === 'dark-tech' || template.layoutStyle === 'streetwear-bold';
            return (
              <Card key={template.id} hover className="overflow-hidden flex flex-col justify-between">
                {/* Realistic Live Storefront Mini-Preview */}
                <div
                  className={`p-4 bg-gradient-to-br ${template.bgTone} dark:from-slate-800 dark:to-slate-900 border-b border-slate-200/70 dark:border-slate-800`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <Badge tone="slate">{template.categoryLabel}</Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-800 px-2.5 py-1 rounded-full shadow-xs">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      {template.badge}
                    </span>
                  </div>

                  {/* Mini Browser Window */}
                  <div
                    className={`rounded-2xl overflow-hidden border shadow-md ${
                      isDarkTheme
                        ? 'bg-slate-950 border-slate-800 text-white'
                        : 'bg-white border-slate-200/80 text-slate-900'
                    }`}
                  >
                    {/* Mini Header */}
                    <div
                      className="px-3 py-2 flex items-center justify-between text-white text-[10px] font-bold"
                      style={{ backgroundColor: template.headerBg || template.accentColor }}
                    >
                      <span>{template.name}</span>
                      <span className="inline-flex items-center gap-1 bg-white/20 px-1.5 py-0.5 rounded">
                        <ShoppingBag className="w-2.5 h-2.5" /> 2
                      </span>
                    </div>

                    {/* Mini Hero */}
                    <div className="relative h-24 overflow-hidden">
                      <img
                        src={template.heroImage}
                        alt={template.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-2.5">
                        <p className="text-[11px] font-extrabold text-white line-clamp-1">
                          {template.heroHeadline}
                        </p>
                      </div>
                    </div>

                    {/* Mini Products */}
                    <div className="p-2.5 grid grid-cols-2 gap-2">
                      {template.sampleProducts.slice(0, 2).map((item) => (
                        <div
                          key={item.name}
                          className={`rounded-xl p-1.5 border ${
                            isDarkTheme
                              ? 'bg-slate-900 border-slate-800'
                              : 'bg-slate-50 border-slate-100'
                          }`}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-full rounded-lg object-cover mb-1.5"
                          />
                          <p className="text-[10px] font-bold truncate">{item.name}</p>
                          <p
                            className="text-[10px] font-extrabold mt-0.5"
                            style={{ color: template.accentColor }}
                          >
                            {item.price} ج.م
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {template.name}
                      </h3>
                      <span className="text-xs font-semibold text-slate-500">
                        باقة {template.planRequired}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {template.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewTemplate(template)}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4" />
                      معاينة حية
                    </Button>
                    <Button
                      href={
                        loggedIn
                          ? `/dashboard/builder/editor?template=${template.id}`
                          : `/register?template=${template.id}`
                      }
                      variant="primary"
                      size="sm"
                      className="flex-1"
                    >
                      استخدم الثيم
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <TemplatePreviewModal
        template={previewTemplate}
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
      />
    </div>
  );
}
