'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import {
  verifyEmailOtp,
  resendVerificationOtp,
  getPendingVerificationEmail,
} from '@/lib/auth-service';

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryEmail = searchParams.get('email') || '';

  const [email] = useState(() => queryEmail || getPendingVerificationEmail());
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const cleaned = code.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleaned)) {
      setError('يرجى إدخال رمز التحقق المكون من 6 أرقام (مثال: 123456).');
      return;
    }

    setSubmitting(true);
    try {
      const result = await verifyEmailOtp({ email, code: cleaned });
      setVerified(true);
      setTimeout(() => {
        router.push(result.redirectTo || '/onboarding');
      }, 900);
    } catch (err) {
      setError(err.message || 'رمز التحقق غير صحيح.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setError('');
    setInfoMessage('');
    setResending(true);
    try {
      const res = await resendVerificationOtp({ email });
      setInfoMessage(res.message);
      setCooldown(30);
    } catch {
      setError('تعذر إعادة إرسال الرمز حالياً.');
    } finally {
      setResending(false);
    }
  };

  if (verified) {
    return (
      <div className="py-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          تم تأكيد بريدك الإلكتروني بنجاح!
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          جاري تحويلك إلى خطوات إعداد متجرك الإلكتروني...
        </p>
        <Button href="/onboarding" variant="primary" size="md">
          المتابعة لإعداد المتجر
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
        أرسلنا رمز تحقق مكون من 6 أرقام إلى بريدك الإلكتروني:{' '}
        <strong className="text-slate-900 dark:text-white" dir="ltr">
          {email || 'merchant@store.eg'}
        </strong>
        <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          تفقد صندوق الوارد أو الرسائل غير المرغوب فيها (Spam) وأدخل الرمز المرسل إليك.
        </span>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center gap-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {infoMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{infoMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="otp-code"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            رمز التحقق (6 أرقام)
          </label>
          <div className="relative">
            <ShieldCheck className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ''));
                if (error) setError('');
              }}
              placeholder="123456"
              dir="ltr"
              className="w-full text-center tracking-[0.5em] font-extrabold pr-10 pl-4 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-lg text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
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
          تأكيد البريد والمتابعة
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
          className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
          {cooldown > 0
            ? `إعادة الإرسال خلال ${cooldown} ثانية`
            : 'إعادة إرسال رمز التحقق'}
        </button>

        <Link
          href="/register"
          className="font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          تغيير البريد الإلكتروني
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="تأكيد البريد الإلكتروني"
      subtitle="خطوة أخيرة لتأمين حسابك والبدء في إعداد متجرك الإلكتروني."
    >
      <Suspense fallback={<div className="py-8 text-center text-sm text-slate-500">جاري التحميل...</div>}>
        <VerifyEmailForm />
      </Suspense>
    </AuthShell>
  );
}
