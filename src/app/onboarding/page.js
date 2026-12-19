import Link from 'next/link';
import { Store, Rocket, Palette, Package, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const metadata = {
  title: 'إعداد المتجر | منصة رَوَاج',
  description: 'الخطوات الأولى لإعداد متجرك الإلكتروني على منصة رَوَاج.',
};

const ONBOARDING_STEPS = [
  {
    title: 'بيانات المتجر الأساسية',
    desc: 'حدد اسم المتجر، النشاط التجاري، والرابط الفرعي الخاص بك.',
    icon: Store,
  },
  {
    title: 'اختيار القالب والألوان',
    desc: 'اختر القالب المناسب لهوية علامتك التجارية.',
    icon: Palette,
  },
  {
    title: 'إضافة أول منتج',
    desc: 'أضف أول منتج بالسعر بالجنيه المصري وصور العرض.',
    icon: Package,
  },
];

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-14 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <Badge tone="emerald">
            <CheckCircle2 className="w-3.5 h-3.5" />
            تم تسجيل الدخول بنجاح
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            مرحباً بك في إعداد متجرك الإلكتروني
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            هذه نقطة الانطلاق لمسار إعداد التاجر (Merchant Onboarding Flow). يمكنك الآن المتابعة إلى لوحة التحكم أو استعراض القوالب.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ONBOARDING_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400">خطوة {index + 1}</span>
                </div>
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {step.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </Card>
            );
          })}
        </div>

        <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                متجرك جاهز للانطلاق
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                انتقل إلى لوحة التحكم أو عد إلى الرئيسية لتصفح القوالب.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button href="/dashboard/builder/themes" variant="outline" size="sm">
              اختيار قالب
            </Button>
            <Button href="/dashboard" variant="primary" size="sm">
              دخول لوحة التحكم
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>
        </Card>

        <div className="text-center">
          <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-emerald-600">
            العودة إلى الموقع الرئيسي
          </Link>
        </div>
      </div>
    </div>
  );
}
