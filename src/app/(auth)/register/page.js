'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, Phone, Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import {
  registerMerchant,
  isValidEmail,
  isValidEgyptianPhone,
} from '@/lib/auth-service';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedPlan = searchParams.get('plan') || 'free';
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 3) {
      errors.fullName = 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
    }
    if (!isValidEgyptianPhone(form.phone)) {
      errors.phone = 'أدخل رقم هاتف مصري صحيح (مثال: 01012345678).';
    }
    if (!isValidEmail(form.email)) {
      errors.email = 'يرجى إدخال بريد إلكتروني صحيح.';
    }
    if (!form.password || form.password.length < 8) {
      errors.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'كلمتا المرور غير متطابقتين.';
    }
    if (!form.acceptTerms) {
      errors.acceptTerms = 'يجب الموافقة على الشروط والأحكام للمتابعة.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await registerMerchant({ ...form, plan: selectedPlan });
      router.push(result.redirectTo);
    } catch (err) {
      setServerError(err.message || 'تعذر إنشاء الحساب. يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full pr-10 pl-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
      hasError
        ? 'border-rose-400 focus:ring-rose-500/20'
        : 'border-slate-200 dark:border-slate-700 focus:ring-emerald-500/25 focus:border-emerald-500'
    }`;

  return (
    <AuthShell
      title="إنشاء حساب تاجر جديد"
      subtitle="أنشئ حسابك مجاناً وابدأ إعداد متجرك الإلكتروني في دقائق."
    >
      {serverError && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center gap-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="reg-name"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            الاسم الكامل
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-name"
              type="text"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="مثال: كريم عبد الرحمن"
              className={inputClass(fieldErrors.fullName)}
            />
          </div>
          {fieldErrors.fullName && (
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.fullName}</p>
          )}
        </div>

        {/* Phone & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="reg-phone"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              رقم الهاتف
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="01012345678"
                className={inputClass(fieldErrors.phone)}
              />
            </div>
            {fieldErrors.phone && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="name@store.com"
                className={inputClass(fieldErrors.email)}
              />
            </div>
            {fieldErrors.email && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.email}</p>
            )}
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              كلمة المرور
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="8 أحرف على الأقل"
                className={inputClass(fieldErrors.password)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="تبديل إظهار كلمة المرور"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              تأكيد كلمة المرور
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                placeholder="أعد كتابة كلمة المرور"
                className={inputClass(fieldErrors.confirmPassword)}
              />
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        {/* Accept Terms */}
        <div>
          <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.acceptTerms}
              onChange={(e) => updateField('acceptTerms', e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>
              أوافق على{' '}
              <Link href="/about" className="text-emerald-600 font-semibold hover:underline">
                الشروط والأحكام
              </Link>{' '}
              وسياسة الخصوصية الخاصة بمنصة رَوَاج.
            </span>
          </label>
          {fieldErrors.acceptTerms && (
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
              {fieldErrors.acceptTerms}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          className="w-full"
        >
          إنشاء الحساب
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-400">
        لديك حساب بالفعل؟{' '}
        <Link
          href="/login"
          className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
        >
          تسجيل الدخول
        </Link>
      </div>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm">جاري التحميل...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
