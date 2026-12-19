import Link from 'next/link';
import { Store, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';

const FOOTER_COLUMNS = [
  {
    title: 'المنصة',
    links: [
      { label: 'الرئيسية', href: '/' },
      { label: 'المميزات', href: '/features' },
      { label: 'القوالب الجاهزة', href: '/templates' },
      { label: 'الأسعار والباقات', href: '/pricing' },
    ],
  },
  {
    title: 'الشركة والدعم',
    links: [
      { label: 'من نحن', href: '/about' },
      { label: 'الأسئلة الشائعة', href: '/faq' },
      { label: 'تواصل معنا', href: '/contact' },
      { label: 'تسجيل الدخول', href: '/login' },
    ],
  },
  {
    title: 'ابدأ الآن',
    links: [
      { label: 'إنشاء متجر مجاني', href: '/register' },
      { label: 'قوالب الملابس والأزياء', href: '/templates?category=fashion' },
      { label: 'قوالب الإلكترونيات', href: '/templates?category=electronics' },
      { label: 'قوالب الأثاث والمفروشات', href: '/templates?category=furniture' },
    ],
  },
];

const DEMO_PAYMENT_METHODS = [
  'فودافون كاش (Demo)',
  'إنستاباي (Demo)',
  'Visa / Mastercard (Demo)',
  'الدفع عند الاستلام',
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white block leading-none">
                  رَوَاج
                </span>
                <span className="text-xs text-slate-500">Rawaj Commerce</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed max-w-sm">
              منصة مصرية متكاملة لإنشاء وإدارة المتاجر الإلكترونية. نساعد التجار والعلامات التجارية على البيع أونلاين بسهولة، وتنظيم المخزون والطلبات، والنمو بثقة.
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>القاهرة الجديدة، التجمع الخامس، مصر</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                <a href="mailto:support@rawaj.eg" className="hover:text-emerald-600">
                  support@rawaj.eg
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <span dir="ltr">+2001551361330  </span>
              </div>
            </div>
          </div>

          {/* Link Columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
                {col.title}
              </h3>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Payment Badges & Copyright */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 ml-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              طرق دفع مدعومة:
            </span>
            {DEMO_PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              >
                {method}
              </span>
            ))}
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} منصة رَوَاج للتجارة الإلكترونية. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
