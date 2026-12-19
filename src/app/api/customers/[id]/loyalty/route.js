import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const redeemPointsSchema = z.object({
  pointsToRedeem: z.number().int().positive(),
});

export async function POST(request, { params }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const tenantId = getTenantId(user);
    const { id: customerId } = await params;
    const body = await request.json();
    const validation = redeemPointsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { pointsToRedeem } = validation.data;

    const customer = await prisma.customer.findFirst({
      where: { id: customerId, tenantId },
    });

    if (!customer) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Customer not found.' } },
        { status: 404 }
      );
    }

    if (customer.loyaltyPoints < pointsToRedeem) {
      return NextResponse.json(
        { success: false, error: { code: 'INSUFFICIENT_POINTS', message: 'Customer does not have enough points.' } },
        { status: 400 }
      );
    }

    // Convert Points to Store Credit (100 Points = 50 EGP)
    const creditEarned = (pointsToRedeem / 100) * 50;

    const updatedCustomer = await prisma.customer.update({
      where: { id: customer.id },
      data: {
        loyaltyPoints: { decrement: pointsToRedeem },
        storeCredit: { increment: creditEarned },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        customer: updatedCustomer,
        creditEarned,
      },
    });
  } catch (err) {
    console.error('Customer Loyalty POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
