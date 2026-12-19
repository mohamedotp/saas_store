'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { loginWithCredentials, isValidIdentifier } from '@/lib/auth-service';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!identifier.trim()) {
      errors.identifier = 'يرجى إدخال اسم المستخدم أو البريد الإلكتروني أو رقم الهاتف.';
    } else if (!isValidIdentifier(identifier)) {
      errors.identifier = 'أدخل اسم مستخدم (3 أحرف على الأقل) أو بريداً إلكترونياً أو رقم هاتف مصري.';
    }

    if (!password) {
      errors.password = 'يرجى إدخال كلمة المرور.';
    } else if (password.length < 6) {
      errors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.';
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
      const result = await loginWithCredentials({ identifier, password, rememberMe });
      router.push(result.redirectTo || '/onboarding');
    } catch (err) {
      setServerError(err.message || 'حدث خطأ أثناء تسجيل الدخول. حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="تسجيل الدخول إلى متجرك"
      subtitle="أدخل بريدك الإلكتروني أو رقم هاتفك للوصول إلى لوحة تحكم رَوَاج."
    >
      {serverError && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center gap-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Email or Phone */}
        <div>
          <label
            htmlFor="login-identifier"
            className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            اسم المستخدم أو البريد الإلكتروني أو الهاتف
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-identifier"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) setFieldErrors({ ...fieldErrors, identifier: '' });
              }}
              placeholder="sayed_ahmed أو name@store.com أو 01012345678"
              className={`w-full pr-10 pl-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 dark:[color-scheme:dark] border text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                fieldErrors.identifier
                  ? 'border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-emerald-500/25 focus:border-emerald-500'
              }`}
            />
          </div>
          {fieldErrors.identifier && (
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">
              {fieldErrors.identifier}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              كلمة المرور
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              نسيت كلمة المرور؟
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
              }}
              placeholder="••••••••"
              className={`w-full pr-10 pl-11 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 dark:[color-scheme:dark] border text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                fieldErrors.password
                  ? 'border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-emerald-500/25 focus:border-emerald-500'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1.5">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {/* Remember Me */}
        <label className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
          <span>تذكرني على هذا الجهاز</span>
        </label>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          className="w-full"
        >
          تسجيل الدخول
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-7 pt-6 border-t border-slate-200 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-400">
        ليس لديك حساب بعد؟{' '}
        <Link
          href="/register"
          className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
        >
          أنشئ متجرك مجاناً
        </Link>
      </div>
    </AuthShell>
  );
}
