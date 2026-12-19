'use client';

import { ShoppingBag, Search, Sparkles, Star } from 'lucide-react';

export function StorefrontRenderer({
  store,
  schema,
  products = [],
  categories = [],
  selectedSectionId = null,
  onSelectSection = null,
  isEditingMode = false,
}) {
  const themeId = schema?.themeId || 'fashion';
  const primary = schema?.colors?.primary || '#059669';
  const secondary = schema?.colors?.secondary || '#0f172a';
  const font = schema?.font || 'IBM Plex Sans Arabic';

  const isDarkTheme = themeId === 'electronics';
  const isSoftBeauty = themeId === 'beauty';
  const isWarmFurniture = themeId === 'furniture';
  const isFoodMenu = themeId === 'food';

  const pageBg = isDarkTheme
    ? 'bg-slate-950 text-slate-100'
    : isWarmFurniture
    ? 'bg-amber-50/40 text-stone-900'
    : 'bg-white text-slate-900';

  const sectionMutedBg = isDarkTheme
    ? 'bg-slate-900/70'
    : isWarmFurniture
    ? 'bg-orange-50/60'
    : isSoftBeauty
    ? 'bg-rose-50/40'
    : 'bg-slate-50';

  const cardSurface = isDarkTheme
    ? 'bg-slate-900 border-slate-800 text-white'
    : 'bg-white border-slate-200 text-slate-900';

  const radiusClass = isSoftBeauty ? 'rounded-3xl' : isDarkTheme ? 'rounded-xl' : 'rounded-2xl';

  return (
    <div
      className={`min-h-full overflow-hidden ${pageBg}`}
      style={{ fontFamily: `${font}, sans-serif` }}
    >
      {/* Announcement Bar */}
      {schema?.header?.showAnnouncement && (
        <div
          className="px-4 py-2 text-center text-xs font-bold text-white"
          style={{ backgroundColor: primary }}
        >
          {schema.header.announcementText}
        </div>
      )}

      {/* Store Header */}
      <header
        className={`px-5 py-4 border-b flex items-center justify-between gap-4 ${
          isDarkTheme
            ? 'bg-slate-900 border-slate-800 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 text-white font-extrabold flex items-center justify-center text-sm ${
              isSoftBeauty ? 'rounded-full' : 'rounded-xl'
            }`}
            style={{ backgroundColor: primary }}
          >
            {store?.logoText || 'م'}
          </div>
          <span className="font-extrabold text-base">{store?.name || 'متجري'}</span>
        </div>

        <nav
          className={`hidden sm:flex items-center gap-4 text-xs font-semibold ${
            isDarkTheme ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <span>الرئيسية</span>
          <span>المنتجات</span>
          <span>العروض</span>
          <span>تواصل معنا</span>
        </nav>

        <div className="flex items-center gap-2">
          {schema?.header?.showSearch && (
            <span
              className={`p-2 rounded-lg ${
                isDarkTheme ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Search className="w-4 h-4" />
            </span>
          )}
          {schema?.header?.showCart && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white ${
                isSoftBeauty ? 'rounded-full' : 'rounded-xl'
              }`}
              style={{ backgroundColor: isDarkTheme ? primary : secondary }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              السلة (0)
            </span>
          )}
        </div>
      </header>

      {/* Dynamic JSON Sections */}
      <div className={isDarkTheme ? 'divide-y divide-slate-800' : 'divide-y divide-slate-100'}>
        {(schema?.sections || [])
          .filter((sec) => sec.visible)
          .map((sec) => {
            const isSelected = isEditingMode && selectedSectionId === sec.id;
            const wrapperClass = isEditingMode
              ? `relative transition-all cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-emerald-500 ring-inset'
                    : 'hover:ring-2 hover:ring-emerald-300/60 hover:ring-inset'
                }`
              : '';

            return (
              <div
                key={sec.id}
                onClick={() => isEditingMode && onSelectSection?.(sec.id)}
                className={wrapperClass}
              >
                {isEditingMode && (
                  <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                    {sec.label}
                  </span>
                )}

                {sec.type === 'hero' && (
                  <section className={`p-6 sm:p-10 ${sectionMutedBg}`}>
                    {isWarmFurniture || isSoftBeauty ? (
                      /* Full-bleed Overlay Hero */
                      <div className={`relative overflow-hidden ${radiusClass} h-64 sm:h-72`}>
                        {sec.data.imageUrl && (
                          <img
                            src={sec.data.imageUrl}
                            alt={sec.data.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-l from-slate-950/80 via-slate-950/45 to-transparent flex items-center p-6 sm:p-10">
                          <div className="max-w-md space-y-3 text-white">
                            {sec.data.badge && (
                              <span
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold"
                                style={{ backgroundColor: primary }}
                              >
                                <Sparkles className="w-3 h-3" />
                                {sec.data.badge}
                              </span>
                            )}
                            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                              {sec.data.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                              {sec.data.subtitle}
                            </p>
                            <button
                              type="button"
                              className={`px-5 py-2.5 text-xs font-bold text-white shadow-sm ${
                                isSoftBeauty ? 'rounded-full' : 'rounded-xl'
                              }`}
                              style={{ backgroundColor: primary }}
                            >
                              {sec.data.ctaText || 'تسوق الآن'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Split Editorial / Tech Hero */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="space-y-3">
                          {sec.data.badge && (
                            <span
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold text-white"
                              style={{ backgroundColor: primary }}
                            >
                              <Sparkles className="w-3 h-3" />
                              {sec.data.badge}
                            </span>
                          )}
                          <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                            {sec.data.title}
                          </h2>
                          <p
                            className={`text-xs sm:text-sm leading-relaxed ${
                              isDarkTheme ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            {sec.data.subtitle}
                          </p>
                          <button
                            type="button"
                            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm"
                            style={{ backgroundColor: primary }}
                          >
                            {sec.data.ctaText || 'تسوق الآن'}
                          </button>
                        </div>
                        <div className={`h-48 sm:h-60 overflow-hidden bg-slate-200 ${radiusClass}`}>
                          {sec.data.imageUrl && (
                            <img
                              src={sec.data.imageUrl}
                              alt={sec.data.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {sec.type === 'categories_grid' && (
                  <section className="p-6 sm:p-8">
                    <div className="mb-5">
                      <h3 className="text-lg font-extrabold">{sec.data.title}</h3>
                      <p className={`text-xs ${isDarkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
                        {sec.data.subtitle}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {categories.slice(0, 4).map((cat) => (
                        <div
                          key={cat.id}
                          className={`border overflow-hidden text-center ${radiusClass} ${cardSurface}`}
                        >
                          <div className="h-24 bg-slate-100 dark:bg-slate-800">
                            {cat.image && (
                              <img
                                src={cat.image}
                                alt={cat.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <p className="p-2.5 text-xs font-bold">{cat.name}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {sec.type === 'featured_products' && (
                  <section className={`p-6 sm:p-8 ${sectionMutedBg}`}>
                    <div className="mb-5">
                      <h3 className="text-lg font-extrabold">{sec.data.title}</h3>
                      <p className={`text-xs ${isDarkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
                        {sec.data.subtitle}
                      </p>
                    </div>
                    <div
                      className={
                        isFoodMenu
                          ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                          : 'grid grid-cols-2 sm:grid-cols-4 gap-3'
                      }
                    >
                      {products.slice(0, sec.data.limit || 4).map((prod) => (
                        <div
                          key={prod.id}
                          className={`border p-2.5 ${radiusClass} ${cardSurface} ${
                            isFoodMenu ? 'flex items-center gap-3' : 'space-y-2'
                          }`}
                        >
                          <div
                            className={`overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 ${
                              isFoodMenu ? 'w-24 h-20 rounded-xl' : 'h-28 w-full rounded-xl'
                            }`}
                          >
                            {prod.image && (
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-1 text-amber-400">
                              <Star className="w-3 h-3 fill-current" />
                              <span className="text-[10px] text-slate-400 font-bold">4.9</span>
                            </div>
                            <p className="text-xs font-bold truncate">{prod.name}</p>
                            <div className="flex items-center justify-between pt-0.5">
                              <span className="text-xs font-extrabold" style={{ color: primary }}>
                                {prod.price} ج.م
                              </span>
                              <span
                                className="text-[10px] px-2 py-0.5 rounded-lg text-white font-bold"
                                style={{ backgroundColor: primary }}
                              >
                                أضف +
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {sec.type === 'promo_banner' && (
                  <section className="p-6 sm:p-8">
                    <div
                      className={`p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${radiusClass}`}
                      style={{ backgroundColor: secondary }}
                    >
                      <div>
                        <h3 className="text-lg font-extrabold">{sec.data.title}</h3>
                        <p className="text-xs text-slate-300 mt-1">{sec.data.subtitle}</p>
                      </div>
                      <span
                        className={`px-4 py-2 text-xs font-bold text-white shrink-0 text-center ${
                          isSoftBeauty ? 'rounded-full' : 'rounded-xl'
                        }`}
                        style={{ backgroundColor: primary }}
                      >
                        {sec.data.ctaText || 'تسوق العرض'}
                      </span>
                    </div>
                  </section>
                )}
              </div>
            );
          })}
      </div>

      {/* Store Footer */}
      <footer
        className="px-6 py-8 text-white text-xs space-y-3"
        style={{ backgroundColor: secondary }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-md space-y-1">
            <p className="font-extrabold text-sm">{store?.name || 'متجري'}</p>
            <p className="text-slate-300">{schema?.footer?.aboutText}</p>
          </div>
          {schema?.footer?.showContact && (
            <div className="text-slate-300 space-y-0.5">
              <p>{store?.phone}</p>
              <p>{store?.email}</p>
            </div>
          )}
        </div>
        <div className="pt-3 border-t border-white/10 text-slate-400">
          {schema?.footer?.copyrightText}
        </div>
      </footer>
    </div>
  );
}
