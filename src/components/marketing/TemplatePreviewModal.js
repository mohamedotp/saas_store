'use client';

import { useState } from 'react';
import { Monitor, Smartphone, ShoppingBag, Check, ArrowLeft, Sparkles, Search, Star } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { isAuthenticated } from '@/lib/auth-service';

export function TemplatePreviewModal({ template, open, onClose }) {
  const [viewport, setViewport] = useState('desktop');
  const [cartCount, setCartCount] = useState(2);
  const loggedIn = isAuthenticated();

  if (!template) return null;

  const isDarkTheme =
    template.layoutStyle === 'dark-tech' || template.layoutStyle === 'streetwear-bold';
  const isSoftRounded = template.layoutStyle === 'soft-beauty';
  const isFoodMenu = template.layoutStyle === 'food-menu';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`معاينة ثيم: ${template.name}`}
      subtitle={`${template.categoryLabel} • متاح من باقة ${template.planRequired}`}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-5">
        {/* Viewport Switcher & Info */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge tone="emerald">{template.categoryLabel}</Badge>
            <Badge tone="slate">باقة {template.planRequired}</Badge>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              سطح المكتب
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              الموبايل
            </button>
          </div>
        </div>

        {/* Interactive Live Storefront Preview */}
        <div
          className={`mx-auto transition-all duration-300 rounded-2xl border overflow-hidden shadow-lg ${
            viewport === 'mobile' ? 'max-w-sm' : 'w-full'
          } ${
            isDarkTheme
              ? 'bg-slate-950 border-slate-800 text-white'
              : 'bg-slate-50 border-slate-200 text-slate-900'
          }`}
        >
          {/* Announcement Bar */}
          <div
            className="px-4 py-1.5 text-center text-[11px] font-bold text-white"
            style={{ backgroundColor: template.accentColor }}
          >
            شحن سريع لجميع محافظات مصر • الدفع عند الاستلام أو أونلاين
          </div>

          {/* Store Header */}
          <div
            className="px-5 py-3.5 text-white flex items-center justify-between"
            style={{ backgroundColor: template.headerBg || template.accentColor }}
          >
            <span className="font-extrabold text-sm">{template.name}</span>
            <div className="flex items-center gap-3 text-xs">
              <span className="hidden sm:inline opacity-90">الرئيسية</span>
              <span className="hidden sm:inline opacity-90">المنتجات</span>
              <Search className="w-3.5 h-3.5 opacity-80" />
              <span className="inline-flex items-center gap-1 bg-white/20 px-2.5 py-1 rounded-lg font-bold">
                <ShoppingBag className="w-3.5 h-3.5" />
                السلة ({cartCount})
              </span>
            </div>
          </div>

          {/* Store Hero */}
          <div className="p-4 sm:p-5 space-y-5">
            <div
              className={`relative overflow-hidden border ${
                isSoftRounded ? 'rounded-3xl' : 'rounded-2xl'
              } ${isDarkTheme ? 'border-slate-800' : 'border-slate-200'}`}
            >
              <img
                src={template.heroImage}
                alt={template.name}
                className="w-full h-44 sm:h-52 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-slate-950/85 via-slate-950/50 to-transparent flex items-center p-5 sm:p-7">
                <div className="max-w-sm space-y-2 text-white">
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: template.accentColor }}
                  >
                    <Sparkles className="w-3 h-3" />
                    {template.badge}
                  </span>
                  <h4 className="text-lg sm:text-xl font-extrabold leading-snug">
                    {template.heroHeadline}
                  </h4>
                  <p className="text-[11px] text-slate-200 line-clamp-2">{template.description}</p>
                </div>
              </div>
            </div>

            {/* Products Layout (varies by theme style) */}
            <div
              className={
                isFoodMenu || viewport === 'mobile'
                  ? 'grid grid-cols-1 gap-3'
                  : 'grid grid-cols-1 sm:grid-cols-3 gap-3'
              }
            >
              {template.sampleProducts.map((product) => (
                <div
                  key={product.name}
                  className={`border p-3 transition-all ${
                    isSoftRounded ? 'rounded-3xl' : 'rounded-2xl'
                  } ${
                    isDarkTheme
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-white border-slate-200'
                  } ${isFoodMenu ? 'flex items-center gap-3' : 'space-y-2.5'}`}
                >
                  <div
                    className={`relative overflow-hidden bg-slate-100 shrink-0 ${
                      isSoftRounded ? 'rounded-2xl' : 'rounded-xl'
                    } ${isFoodMenu ? 'w-24 h-20' : 'h-32 w-full'}`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/95 text-slate-800 shadow-xs">
                      {product.tag}
                    </span>
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-1 text-amber-400">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-[10px] font-bold text-slate-400">4.9</span>
                    </div>
                    <h5 className="text-xs font-bold line-clamp-1">{product.name}</h5>
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span
                          className="text-sm font-extrabold"
                          style={{ color: template.accentColor }}
                        >
                          {product.price.toLocaleString('en-US')} ج.م
                        </span>
                        {product.oldPrice && (
                          <span className="text-[10px] text-slate-400 line-through mr-1.5">
                            {product.oldPrice} ج.م
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCartCount((c) => c + 1)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white cursor-pointer hover:opacity-90"
                        style={{ backgroundColor: template.accentColor }}
                      >
                        أضف +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features & CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap gap-3">
            {template.features.map((feat) => (
              <span
                key={feat}
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {feat}
              </span>
            ))}
          </div>

          <Button
            href={
              loggedIn
                ? `/dashboard/builder/editor?template=${template.id}`
                : `/register?template=${template.id}`
            }
            variant="primary"
            size="md"
          >
            ابدأ بهذا الثيم
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Modal>
  );
}
