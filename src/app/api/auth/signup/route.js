import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'PUBLIC_SIGNUP_DISABLED',
        message: 'التسجيل المباشر مغلق. يتم إنشاء حسابات المتاجر والشركات حصرياً عبر مدير المنصة (Super Admin).',
      },
    },
    { status: 403 }
  );
}
