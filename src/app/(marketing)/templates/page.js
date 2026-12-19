import { Badge } from '@/components/ui/Badge';
import { TemplateGallerySection } from '@/components/marketing/TemplateGallerySection';

export const metadata = {
  title: 'قوالب المتاجر | منصة رَوَاج للتجارة الإلكترونية',
  description:
    'استعرض قوالب متاجر إلكترونية جاهزة ومصممة لقطاعات الأزياء، الإلكترونيات، التجميل، الأثاث، والمأكولات في مصر.',
};

export default function TemplatesPage() {
  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <Badge tone="emerald">معرض القوالب الجاهزة</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white">
            اختر واجهة متجر تعبّر عن علامتك التجارية
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            قوالب عربية احترافية متوافقة مع الهواتف المحمولة، قابلة للتخصيص بالكامل، ومجهزة لعرض منتجاتك بأفضل صورة.
          </p>
        </div>

        <TemplateGallerySection enableFilters />
      </div>
    </div>
  );
}
