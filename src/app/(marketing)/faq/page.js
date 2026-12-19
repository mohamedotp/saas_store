'use client';

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { FAQS, FAQ_CATEGORIES } from '@/lib/marketing-data';
import { Badge } from '@/components/ui/Badge';
import { Accordion } from '@/components/ui/Accordion';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

export default function FaqPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filteredFaqs = useMemo(() => {
    let list = FAQS;
    if (selectedCategory !== 'all') {
      list = list.filter((item) => item.category === selectedCategory);
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
      );
    }
    return list;
  }, [selectedCategory, query]);

  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-4">
          <Badge tone="emerald">مركز المساعدة</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white">
            الأسئلة الشائعة
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            ابحث عن إجابات واضحة حول إنشاء المتجر، الباقات، الدفع، الشحن، والقوالب.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن سؤال (مثال: عمولة، شحن، دومين...)"
            className="w-full pr-12 pl-4 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {FAQ_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Accordion List */}
        {filteredFaqs.length === 0 ? (
          <EmptyState
            title="لم نجد أسئلة مطابقة لبحثك"
            description="جرّب كلمات بحث مختلفة أو تواصل معنا مباشرة للإجابة على استفسارك."
            actionLabel="إعادة تعيين البحث"
            onAction={() => {
              setSelectedCategory('all');
              setQuery('');
            }}
          />
        ) : (
          <Accordion items={filteredFaqs} />
        )}

        {/* Still Have Questions */}
        <div className="mt-14 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            لم تجد إجابة لسؤالك؟
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            فريق الدعم الفني جاهز لمساعدتك والإجابة على كل استفساراتك.
          </p>
          <div className="pt-2">
            <Button href="/contact" variant="primary" size="md">
              تواصل معنا الآن
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
