import { Target, Compass, ShieldCheck, Zap, HeartHandshake, TrendingUp, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export const metadata = {
  title: 'من نحن | منصة رَوَاج للتجارة الإلكترونية',
  description:
    'تعرف على قصة منصة رَوَاج، رؤيتنا ورسالتنا في تمكين التجار المصريين من بناء وإدارة متاجرهم الإلكترونية باحترافية.',
};

const ADVANTAGES = [
  {
    title: 'مصممة للسوق المصري',
    description:
      'تفاصيل العملة بالجنيه المصري، الشحن لكل المحافظات، وطرق الدفع المحلية المألوفة لعملائك.',
    icon: Zap,
  },
  {
    title: 'بساطة دون تنازل عن القوة',
    description:
      'واجهة عربية واضحة لأي تاجر، مع أدوات قوية لإدارة المخزون والموظفين والتقارير المالية.',
    icon: ShieldCheck,
  },
  {
    title: 'نمو مستمر بدون عمولات',
    description:
      'نؤمن أن أرباحك لك وحدك، لذلك لا نفرض أي نسبة على مبيعاتك مهما كبر حجم متجرك.',
    icon: TrendingUp,
  },
  {
    title: 'دعم فني وشراكة حقيقية',
    description:
      'فريق دعم عربي متواجد لمساعدتك في إطلاق متجرك، تنظيم منتجاتك، وتحقيق أولى مبيعاتك.',
    icon: HeartHandshake,
  },
];

export default function AboutPage() {
  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Intro */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Badge tone="emerald">قصتنا وهويتنا</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
            نُمكّن التجار في مصر من التحول الرقمي وبناء علامات تجارية مستدامة
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            انطلقت منصة <strong>رَوَاج</strong> لتسد الفجوة بين طموح التاجر المصري والحلول التقنية المعقدة. نقدم بنية سحابية موحدة تتيح لأي مشروع إطلاق متجره الإلكتروني وإدارة مبيعاته ومخزونه من مكان واحد.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { value: '+500', label: 'تاجر وعلامة تجارية' },
            { value: '27', label: 'محافظة مدعومة بالشحن' },
            { value: '99.9%', label: 'استقرار وتشغيل سحابي' },
            { value: '0%', label: 'عمولة على المبيعات' },
          ].map((stat) => (
            <Card key={stat.label} className="p-6 text-center">
              <p className="text-3xl sm:text-4xl font-black text-emerald-600 dark:text-emerald-400">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 mt-1.5">
                {stat.label}
              </p>
            </Card>
          ))}
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">رسالتنا</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              تسهيل دخول التجار وأصحاب المشاريع الصغيرة والمتوسطة إلى عالم التجارة الإلكترونية بأقل تكلفة وأعلى جودة تقنية، مع توفير أدوات عملية لإدارة الطلبات والمخزون والمحاسبة اليومية.
            </p>
          </Card>

          <Card className="p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">رؤيتنا</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              أن نكون الشريك التقني الأول للتجارة الإلكترونية في مصر والمنطقة العربية، عبر بناء منظومة متكاملة تربط التاجر بالعميل وشركات الشحن وبوابات الدفع بسلاسة تامة.
            </p>
          </Card>
        </div>

        {/* Platform Advantages */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              لماذا يختار التجار منصة رَوَاج؟
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ADVANTAGES.map((adv) => {
              const Icon = adv.icon;
              return (
                <Card key={adv.title} hover className="p-6 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1.5">
                      {adv.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {adv.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button href="/register" variant="primary" size="lg">
            ابدأ متجرك مع رَوَاج الآن
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
