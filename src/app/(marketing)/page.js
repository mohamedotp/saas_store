import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Star,
  Store,
  ShieldCheck,
} from 'lucide-react';
import {
  TRUSTED_MERCHANTS,
  PLATFORM_FEATURES,
  HOW_IT_WORKS_STEPS,
  TESTIMONIALS,
  FAQS,
} from '@/lib/marketing-data';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Accordion } from '@/components/ui/Accordion';
import { HeroPreview } from '@/components/marketing/HeroPreview';
import { TemplateGallerySection } from '@/components/marketing/TemplateGallerySection';
import { PricingSection } from '@/components/marketing/PricingSection';
import { FeatureIcon } from '@/components/marketing/FeatureIcon';

export const metadata = {
  title: 'رَوَاج | أنشئ متجرك الإلكتروني وابدأ البيع بسهولة',
  description:
    'منصة التجارة الإلكترونية الرائدة للتجار في مصر. أطلق متجرك الإلكتروني خلال دقائق مع دعم الدفع والشحن المحلي وإدارة المخزون.',
};

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-emerald-50/30 to-slate-50 dark:from-slate-950 dark:via-slate-900/40 dark:to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <Badge tone="emerald">
                <Sparkles className="w-3.5 h-3.5" />
                مصممة خصيصاً للتجار في مصر
              </Badge>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-[1.25] tracking-tight">
                أنشئ متجرك الإلكتروني وابدأ البيع بسهولة
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                حوّل نشاطك التجاري إلى متجر إلكتروني احترافي في دقائق. أضف منتجاتك بالجنيه المصري، استقبل الطلبات، وتابع مخزونك وأرباحك من لوحة تحكم واحدة بدون أي خبرة برمجية.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button href="/register" variant="primary" size="lg">
                  ابدأ متجرك مجاناً
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <Button href="/features" variant="outline" size="lg">
                  استكشف المميزات
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  بدون عمولة على المبيعات
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  باقة مجانية للبدء الفوري
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  دعم فني عربي
                </span>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6">
              <HeroPreview />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trusted By Merchants */}
      <section className="py-12 border-y border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 mb-7">
            يثق بنا المئات من التجار والعلامات التجارية الصاعدة في جميع محافظات مصر
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {TRUSTED_MERCHANTS.map((merchant) => (
              <div
                key={merchant.name}
                className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-center"
              >
                <div className="flex items-center gap-1.5 font-extrabold text-sm text-slate-800 dark:text-slate-100">
                  <Store className="w-4 h-4 text-emerald-600" />
                  {merchant.name}
                </div>
                <span className="text-[11px] text-slate-500 mt-1">
                  {merchant.category} • {merchant.city}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Platform Features */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge tone="emerald">كل ما يحتاجه متجرك</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
              أدوات متكاملة لإدارة ونمو تجارتك
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              من إدارة المنتجات والمخزون وحتى الدفع والشحن والتقارير المالية، كل شيء مصمم ليعمل معاً بسلاسة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLATFORM_FEATURES.map((feature) => (
              <Card key={feature.id} hover className="p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <FeatureIcon name={feature.iconName} className="w-5 h-5" />
                    </div>
                    <Badge tone={feature.isDemoIntegration ? 'amber' : 'slate'}>
                      {feature.badge}
                    </Badge>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.shortDesc}
                  </p>
                </div>
              </Card>
            ))}
          </div>

          <div className="text-center mt-10">
            <Button href="/features" variant="outline" size="md">
              استعرض جميع المميزات بالتفصيل
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge tone="blue">خطوات بسيطة</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
              كيف تبدأ متجرك في 4 خطوات؟
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              مسار واضح وسريع ينقلك من الفكرة إلى استقبال أول طلب أونلاين في نفس اليوم.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
                    <FeatureIcon name={item.iconName} className="w-5 h-5" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 dark:text-slate-800">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Store Template Gallery Preview */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2.5 max-w-xl">
              <Badge tone="emerald">قوالب جاهزة</Badge>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
                تصميمات متاجر تناسب نشاطك التجاري
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                اختر القالب الأنسب لمنتجاتك وعاين تجربة العميل على الكمبيوتر والموبايل قبل البدء.
              </p>
            </div>
            <Button href="/templates" variant="outline" size="md">
              تصفح جميع القوالب
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>

          <TemplateGallerySection limit={3} />
        </div>
      </section>

      {/* 6. Pricing Preview */}
      <section className="py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
            <Badge tone="emerald">خطط مرنة</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
              أسعار واضحة بالجنيه المصري
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              ابدأ مجاناً وقم بالترقية فقط عندما ينمو متجرك، بدون أي عمولة على المبيعات.
            </p>
          </div>

          <PricingSection />

          <div className="text-center mt-10">
            <Button href="/pricing" variant="ghost" size="md">
              مقارنة الباقات والحدود بالتفصيل
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge tone="amber">قصص نجاح</Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
              ماذا يقول التجار عن منصة رَوَاج؟
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <Card key={item.name} className="p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ Section */}
      <section className="py-20 bg-white dark:bg-slate-900/50 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-3">
            <Badge tone="slate">إجابات سريعة</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              الأسئلة الشائعة
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              أهم الاستفسارات حول إنشاء المتجر، الباقات، الدفع والشحن.
            </p>
          </div>

          <Accordion items={FAQS.slice(0, 5)} />

          <div className="text-center mt-8">
            <Button href="/faq" variant="outline" size="md">
              عرض جميع الأسئلة الشائعة
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto rounded-[2rem] bg-gradient-to-l from-emerald-600 via-emerald-700 to-teal-800 text-white p-8 sm:p-14 shadow-2xl shadow-emerald-900/20 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                ابدأ بدون أي مخاطرة أو بطاقة بنكية
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
                جاهز لإطلاق متجرك الإلكتروني اليوم؟
              </h2>
              <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
                انضم إلى التجار المصريين الذين يديرون مبيعاتهم ومخزونهم باحترافية عبر منصة رَوَاج.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                href="/register"
                size="lg"
                className="bg-white text-emerald-800 hover:bg-emerald-50 shadow-lg"
              >
                ابدأ متجرك مجاناً
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <Button
                href="/contact"
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                تحدث مع فريقنا
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
