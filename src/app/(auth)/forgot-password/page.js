'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, AlertCircle, CheckCircle2, ArrowRight, Send } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { requestPasswordReset, isValidEmailOrPhone } from '@/lib/auth-service';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetResult, setResetResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('يرجى إدخال البريد الإلكتروني أو رقم الهاتف.');
      return;
    }
    if (!isValidEmailOrPhone(identifier)) {
      setError('يرجى إدخال بريد إلكتروني صحيح أو رقم هاتف مصري صحيح.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestPasswordReset({ identifier });
      setResetResult(result);
    } catch (err) {
      setError(err.message || 'تعذر إرسال طلب استعادة كلمة المرور.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="استعادة كلمة المرور"
      subtitle="أدخل البريد الإلكتروني أو رقم الهاتف المسجل وسنرسل لك تعليمات إعادة التعيين."
    >
      {resetResult ? (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{resetResult.message}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              تم الإرسال إلى: <strong dir="ltr">{resetResult.sentTo}</strong>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <p className="font-bold text-slate-900 dark:text-white">تعليمات إعادة التعيين:</p>
            <ol className="list-decimal list-inside space-y-1.5">
              <li>افتح رسالة الاستعادة في بريدك الإلكتروني أو رسائل هاتفك.</li>
              <li>اتبع الرابط المؤقت أو أدخل الرمز لتعيين كلمة مرور جديدة.</li>
              <li>في حال عدم وصول الرسالة خلال دقائق، تفحص مجلد الرسائل غير المرغوب فيها (Spam).</li>
            </ol>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button href="/login" variant="primary" size="md" className="flex-1">
              العودة لتسجيل الدخول
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                setResetResult(null);
                setIdentifier('');
              }}
            >
              إرسال لبيانات أخرى
            </Button>
          </div>
        </div>
      ) : (
        <>
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center gap-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="forgot-identifier"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                البريد الإلكتروني أو رقم الهاتف
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="forgot-identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="name@store.com أو 01012345678"
                  className="w-full pr-10 pl-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="w-full"
            >
              <Send className="w-4 h-4" />
              إرسال تعليمات الاستعادة
            </Button>
          </form>

          <div className="mt-7 pt-6 border-t border-slate-200 dark:border-slate-800 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600"
            >
              <ArrowRight className="w-4 h-4" />
              العودة إلى تسجيل الدخول
            </Link>
          </div>
        </>
      )}
    </AuthShell>
  );
}
