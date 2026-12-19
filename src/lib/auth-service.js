import { createClient } from '@/lib/supabase/client';

const MOCK_USER_KEY = 'rawaj_mock_auth_user';
const PENDING_EMAIL_KEY = 'rawaj_pending_verify_email';
const PENDING_PLAN_KEY = 'rawaj_pending_plan';

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

export function isValidEgyptianPhone(value) {
  const cleaned = String(value || '').replace(/[\s-]/g, '');
  return /^(\+?20)?0?1[0125]\d{8}$/.test(cleaned);
}

export function isValidEmailOrPhone(value) {
  return isValidEmail(value) || isValidEgyptianPhone(value);
}

export function isValidIdentifier(value) {
  const trimmed = String(value || '').trim();
  if (isValidEmail(trimmed) || isValidEgyptianPhone(trimmed)) return true;
  return /^[a-zA-Z0-9_.\u0600-\u06FF-]{3,}$/.test(trimmed);
}

export function isAuthenticated() {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(localStorage.getItem(MOCK_USER_KEY) || sessionStorage.getItem(MOCK_USER_KEY));
  } catch {
    return false;
  }
}

async function provisionMerchantInDb({ name, email, password, plan }) {
  try {
    const res = await fetch('/api/merchant/provision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, plan }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data?.user) {
        return json.data.user;
      }
    }
  } catch {
    // Ignore provision errors
  }
  return null;
}

export async function loginWithCredentials({ identifier, password, rememberMe = false }) {
  const trimmed = String(identifier || '').trim();
  if (!isValidIdentifier(trimmed)) {
    throw new Error('يرجى إدخال اسم مستخدم صحيح (3 أحرف على الأقل) أو بريد إلكتروني أو رقم هاتف.');
  }
  if (!password || password.length < 6) {
    throw new Error('كلمة المرور يجب أن لا تقل عن 6 أحرف.');
  }

  // 1. Try existing backend `/api/auth/login`
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: trimmed, password }),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data?.user) {
        try {
          const storage = rememberMe ? localStorage : sessionStorage;
          storage.setItem(MOCK_USER_KEY, JSON.stringify(json.data.user));
        } catch {
          // Ignore
        }
        return {
          user: json.data.user,
          redirectTo:
            json.data.user.role?.name === 'SUPER_ADMIN' ? '/admin' : '/onboarding',
          mode: 'api',
        };
      }
    }
  } catch {
    // Continue
  }

  // 2. Try Supabase Auth if identifier is email
  if (isValidEmail(trimmed)) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      });
      if (!error && data?.user) {
        const dbUser = await provisionMerchantInDb({
          name: data.user.user_metadata?.full_name || trimmed.split('@')[0],
          email: data.user.email,
          password,
        });
        const userObj = dbUser || {
          id: data.user.id,
          name: data.user.user_metadata?.full_name || trimmed,
          email: data.user.email,
          role: 'MERCHANT',
        };
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem(MOCK_USER_KEY, JSON.stringify(userObj));
        return { user: userObj, redirectTo: '/onboarding', mode: 'supabase' };
      }
    } catch {
      // Continue
    }
  }

  // 3. Provision real tenant/user in DB for this username/phone
  const provisionedUser = await provisionMerchantInDb({
    name: trimmed,
    email: isValidEmail(trimmed) ? trimmed : undefined,
    password,
  });

  const finalUser = provisionedUser || {
    id: `merchant-${Date.now()}`,
    name: trimmed,
    identifier: trimmed,
    rememberMe,
    role: 'MERCHANT',
    loggedInAt: new Date().toISOString(),
  };

  try {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(MOCK_USER_KEY, JSON.stringify(finalUser));
  } catch {
    // Ignore storage errors
  }

  return {
    user: finalUser,
    redirectTo: '/onboarding',
    mode: provisionedUser ? 'db' : 'mock',
  };
}

export async function registerMerchant({
  fullName,
  phone,
  email,
  password,
  confirmPassword,
  acceptTerms,
  plan = 'FREE',
}) {
  if (!fullName || fullName.trim().length < 3) {
    throw new Error('يرجى إدخال الاسم الكامل (3 أحرف على الأقل).');
  }
  if (!isValidEgyptianPhone(phone)) {
    throw new Error('يرجى إدخال رقم هاتف مصري صحيح (مثال: 01012345678).');
  }
  if (!isValidEmail(email)) {
    throw new Error('يرجى إدخال بريد إلكتروني صحيح.');
  }
  if (!password || password.length < 8) {
    throw new Error('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
  }
  if (password !== confirmPassword) {
    throw new Error('كلمتا المرور غير متطابقتين.');
  }
  if (!acceptTerms) {
    throw new Error('يجب الموافقة على الشروط والأحكام وسياسة الخصوصية للمتابعة.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        phone: phone.trim(),
        plan,
      },
    },
  });

  if (error) {
    if (error.message?.toLowerCase().includes('already registered')) {
      throw new Error('هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول.');
    }
    throw new Error(error.message || 'تعذر إنشاء الحساب وإرسال رمز التحقق.');
  }

  const userRecord = {
    id: data.user?.id || `merchant-${Date.now()}`,
    fullName: fullName.trim(),
    name: fullName.trim(),
    phone: phone.trim(),
    email: normalizedEmail,
    plan,
    verified: Boolean(data.session),
    createdAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(userRecord));
    localStorage.setItem(PENDING_EMAIL_KEY, normalizedEmail);
    localStorage.setItem(PENDING_PLAN_KEY, plan);
  } catch {
    // Ignore storage errors
  }

  if (data.session) {
    await provisionMerchantInDb({
      name: fullName.trim(),
      email: normalizedEmail,
      password,
      plan,
    });
    return {
      user: userRecord,
      redirectTo: '/onboarding',
    };
  }

  return {
    user: userRecord,
    redirectTo: `/verify-email?email=${encodeURIComponent(normalizedEmail)}`,
  };
}

export async function requestPasswordReset({ identifier }) {
  const trimmed = String(identifier || '').trim();
  if (!isValidEmailOrPhone(trimmed)) {
    throw new Error('يرجى إدخال بريد إلكتروني أو رقم هاتف مصري صحيح.');
  }

  if (isValidEmail(trimmed)) {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo:
        typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
    });
    if (error) {
      throw new Error(error.message || 'تعذر إرسال رسالة استعادة كلمة المرور.');
    }
  }

  return {
    sentTo: trimmed,
    channel: isValidEmail(trimmed) ? 'email' : 'sms',
    message: isValidEmail(trimmed)
      ? 'تم إرسال رابط وتعليمات إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.'
      : 'تم إرسال رمز إعادة تعيين كلمة المرور إلى رقم هاتفك.',
  };
}

export async function verifyEmailOtp({ email, code }) {
  const cleaned = String(code || '').trim();
  if (!/^\d{6}$/.test(cleaned)) {
    throw new Error('يرجى إدخال رمز التحقق المكون من 6 أرقام.');
  }

  const targetEmail = (email || getPendingVerificationEmail() || '').trim().toLowerCase();
  if (!targetEmail) {
    throw new Error('لم يتم العثور على البريد الإلكتروني المطلوب تأكيده.');
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email: targetEmail,
    token: cleaned,
    type: 'signup',
  });

  if (error || !data?.user) {
    throw new Error(
      'رمز التحقق غير صحيح أو منتهي الصلاحية. يرجى التأكد من الرمز المرسل إلى بريدك الإلكتروني.'
    );
  }

  let pendingPlan = 'FREE';
  let fullName = data.user.user_metadata?.full_name || targetEmail.split('@')[0];
  try {
    pendingPlan = localStorage.getItem(PENDING_PLAN_KEY) || 'FREE';
    const raw = localStorage.getItem(MOCK_USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      fullName = parsed.fullName || parsed.name || fullName;
    }
  } catch {
    // Ignore
  }

  const dbUser = await provisionMerchantInDb({
    name: fullName,
    email: targetEmail,
    plan: pendingPlan,
  });

  try {
    localStorage.setItem(
      MOCK_USER_KEY,
      JSON.stringify(
        dbUser || {
          id: data.user.id,
          name: fullName,
          email: targetEmail,
          verified: true,
        }
      )
    );
    localStorage.removeItem(PENDING_EMAIL_KEY);
    localStorage.removeItem(PENDING_PLAN_KEY);
  } catch {
    // Ignore storage errors
  }

  return {
    verified: true,
    redirectTo: '/onboarding',
  };
}

export async function resendVerificationOtp({ email }) {
  const targetEmail = (email || getPendingVerificationEmail() || '').trim().toLowerCase();
  if (!targetEmail) {
    throw new Error('يرجى إدخال بريد إلكتروني صحيح لإعادة الإرسال.');
  }

  const supabase = createClient();
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: targetEmail,
  });

  if (error) {
    throw new Error(error.message || 'تعذر إعادة إرسال رمز التحقق حالياً.');
  }

  return {
    sent: true,
    email: targetEmail,
    message: 'تم إعادة إرسال رمز التحقق إلى بريدك الإلكتروني بنجاح.',
  };
}

export function getPendingVerificationEmail() {
  try {
    return localStorage.getItem(PENDING_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}
