import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';

const STATUS_MAP = {
  pending: 'HELD',
  confirmed: 'HELD',
  shipped: 'SHIPPED',
  delivered: 'COMPLETED',
  cancelled: 'CANCELLED',
};

export async function PATCH(request, context) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const tenantId = getTenantId(user);
    const { id } = await context.params;
    const body = await request.json();

    const dbStatus = body.status ? STATUS_MAP[body.status] || body.status : undefined;

    const updated = await prisma.order.updateMany({
      where: {
        tenantId,
        OR: [{ id }, { invoiceNumber: id }],
      },
      data: {
        ...(dbStatus ? { status: dbStatus } : {}),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('Order status PATCH error:', err);
    return NextResponse.json(
      { success: false, error: { message: err.message } },
      { status: 500 }
    );
  }
}
