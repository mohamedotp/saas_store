import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const createPromotionSchema = z.object({
  code: z.string().nullable().optional(),
  name: z.string().min(2),
  type: z.enum(['PERCENTAGE', 'FIXED_AMOUNT', 'BUY_X_GET_Y']),
  value: z.number().positive(),
  minOrderAmount: z.number().nullable().optional(),
});

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const tenantId = getTenantId(user);

    const promotions = await prisma.promotion.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: promotions });
  } catch (err) {
    console.error('Promotions GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    if (!checkPermission(user, 'CREATE', 'sales')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to manage promotions.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = createPromotionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { code, name, type, value, minOrderAmount } = validation.data;

    const promotion = await prisma.promotion.create({
      data: {
        tenantId,
        code,
        name,
        type,
        value,
        minOrderAmount,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, data: promotion }, { status: 201 });
  } catch (err) {
    console.error('Promotions POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
