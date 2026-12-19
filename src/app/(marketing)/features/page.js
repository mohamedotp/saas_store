import { CheckCircle2, ArrowLeft, Info } from 'lucide-react';
import { PLATFORM_FEATURES } from '@/lib/marketing-data';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FeatureIcon } from '@/components/marketing/FeatureIcon';

export const metadata = {
  title: 'المميزات | منصة رَوَاج للتجارة الإلكترونية',
  description:
    'تعرف على جميع مميزات منصة رَوَاج: إدارة المنتجات، الطلبات، المخزون، تخصيص المتجر، بوابات الدفع والشحن المصرية، وأدوات التسويق والتحليلات.',
};

export default function FeaturesPage() {
  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <Badge tone="emerald">منظومة متكاملة</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
            كل الأدوات التي تحتاجها لبناء متجر إلكتروني ناجح في مصر
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            صممنا كل أداة في رَوَاج لتختصر وقتك وتزيد مبيعاتك، بدءاً من إدارة المنتجات والمخزون وحتى الدفع والشحن والتحليلات المالية.
          </p>
        </div>

        {/* Demo Integrations Notice */}
        <div className="max-w-4xl mx-auto mb-12 p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
          <Info className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            <strong>ملاحظة شفافة:</strong> تكاملات بوابات الدفع الإلكتروني (فودافون كاش، إنستاباي، البطاقات) وشركات الشحن معدة حالياً كـ <strong>تكاملات تجريبية (Demo)</strong> توضح آلية العمل حتى يتم ربط المفاتيح الإنتاجية الخاصة بمتجرك.
          </p>
        </div>

        {/* 8 Core Feature Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PLATFORM_FEATURES.map((feature) => (
            <Card key={feature.id} hover className="p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <FeatureIcon name={feature.iconName} className="w-6 h-6" />
                  </div>
                  <Badge tone={feature.isDemoIntegration ? 'amber' : 'emerald'}>
                    {feature.badge}
                  </Badge>
                </div>

                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2.5">
                  {feature.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                  {feature.fullDesc}
                </p>

                <ul className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  {feature.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 rounded-3xl bg-slate-900 dark:bg-slate-900 border border-slate-800 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold">جرّب جميع المميزات بنفسك الآن</h3>
            <p className="text-sm text-slate-300">
              أنشئ متجرك المجاني في دقائق واستكشف لوحة التحكم الكاملة.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button href="/register" variant="primary" size="lg">
              ابدأ متجرك مجاناً
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Button
              href="/pricing"
              variant="outline"
              size="lg"
              className="border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
            >
              عرض الأسعار
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
