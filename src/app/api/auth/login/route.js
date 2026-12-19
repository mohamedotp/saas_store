import { NextResponse } from 'next/server';
import { findUserByIdentifier } from '@/lib/safe-db';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const loginSchema = z.object({
  identifier: z.string().min(2),
  password: z.string().min(6),
});

export async function POST(request) {
  try {
    const body = await request.json();
    
    const identifier = body.identifier || body.email;
    const validation = loginSchema.safeParse({ identifier, password: body.password });

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'اسم المستخدم/البريد أو كلمة المرور غير صالحة.' } },
        { status: 400 }
      );
    }

    const { identifier: userKey, password } = validation.data;

    // Fetch user using resilient DB helper (Prisma with Supabase REST fallback)
    const dbUser = await findUserByIdentifier(userKey);

    if (!dbUser) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'اسم المستخدم أو كلمة المرور غير صحيحة.' } },
        { status: 401 }
      );
    }

    // Verify Password Hash
    const isPasswordValid = await bcrypt.compare(password, dbUser.passwordHash);

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'اسم المستخدم أو كلمة المرور غير صحيحة.' } },
        { status: 401 }
      );
    }

    if (dbUser.tenant && dbUser.tenant.status === 'SUSPENDED') {
      return NextResponse.json(
        { success: false, error: { code: 'TENANT_SUSPENDED', message: 'تم تعليق حساب هذا المتجر من قبل مدير المنصة.' } },
        { status: 403 }
      );
    }

    // Create a custom session payload
    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          tenant: dbUser.tenant,
          role: dbUser.role,
        },
      },
    });

    // Set auth session cookie
    response.cookies.set('user_session', JSON.stringify({
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      tenantId: dbUser.tenantId,
      roleName: dbUser.role?.name,
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return response;
  } catch (err) {
    console.error('Login POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
