'use client';

import { useState } from 'react';
import {
  Mail,
  MessageCircle,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'استفسار عن الباقات',
    message: '',
  });
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('error');
      setErrorMsg('يرجى ملء الاسم والبريد الإلكتروني ونص الرسالة.');
      return;
    }

    setStatus('loading');
    setTimeout(() => {
      setStatus('success');
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: 'استفسار عن الباقات',
        message: '',
      });
    }, 700);
  };

  return (
    <div className="py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge tone="emerald">نحن هنا لمساعدتك</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white">
            تواصل مع فريق رَوَاج
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            لديك استفسار حول الباقات أو تحتاج مساعدة في نقل متجرك؟ يسعدنا التواصل معك.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Info */}
          <div className="lg:col-span-5 space-y-5">
            <Card className="p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                تواصل مباشر عبر واتساب
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                فريق المبيعات والدعم متاح للرد السريع على استفسارات التجار في مصر.
              </p>
              <a
                href="https://wa.me/201000000000"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <span dir="ltr">+201551361330   </span>
                <span>• محادثة فورية</span>
              </a>
            </Card>

            <Card className="p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                البريد الإلكتروني للدعم
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                للاستفسارات التقنية أو طلبات الشراكات وتجهيز المتاجر الكبرى.
              </p>
              <a
                href="mailto:support@rawaj.eg"
                className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline block"
              >
                support@rawaj.eg
              </a>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                بيانات الشركة ومواعيد العمل
              </h2>
              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                  <span>التجمع الخامس، القاهرة الجديدة، محافظة القاهرة، مصر</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                  <span>الأحد إلى الخميس: 9:00 صباحاً — 6:00 مساءً بتوقيت القاهرة</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-6">
                أرسل لنا رسالة
              </h2>

              {status === 'success' ? (
                <div className="p-8 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    تم استلام رسالتك بنجاح!
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    شكراً لتواصلك مع رَوَاج. سيتواصل معك أحد أعضاء فريقنا خلال ساعات العمل.
                  </p>
                  <Button variant="outline" size="sm" onClick={() => setStatus('idle')}>
                    إرسال رسالة أخرى
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {status === 'error' && (
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center gap-2 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        الاسم الكامل *
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="مثال: محمد أحمد"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        البريد الإلكتروني *
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="name@store.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        رقم الهاتف / واتساب
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="010xxxxxxxx"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        موضوع الرسالة
                      </label>
                      <select
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      >
                        <option>استفسار عن الباقات</option>
                        <option>طلب مساعدة تقنية</option>
                        <option>باقات الشركات والأعمال</option>
                        <option>اقتراح أو شراكة</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      تفاصيل رسالتك *
                    </label>
                    <textarea
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="اكتب استفسارك بالتفصيل وسنرد عليك في أسرع وقت..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={status === 'loading'}
                    className="w-full sm:w-auto"
                  >
                    <Send className="w-4 h-4" />
                    إرسال الرسالة
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
