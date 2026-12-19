import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const createCustomerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  address: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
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

    if (!checkPermission(user, 'READ', 'customers')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view customers.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    const customers = await prisma.customer.findMany({
      where: { tenantId },
      include: {
        orders: {
          select: {
            id: true,
            total: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedCustomers = customers.map((c) => {
      const totalSpending = c.orders.reduce((acc, o) => acc + parseFloat(o.total), 0);
      const lastOrder = c.orders.length > 0 ? c.orders[c.orders.length - 1].createdAt : null;

      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email,
        address: c.address,
        notes: c.notes,
        ordersCount: c.orders.length,
        totalSpending: Math.round(totalSpending * 100) / 100,
        lastPurchase: lastOrder,
        createdAt: c.createdAt,
      };
    });

    return NextResponse.json({ success: true, data: formattedCustomers });
  } catch (err) {
    console.error('Customers GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'customers')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to add customers.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = createCustomerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { name, phone, email, address, notes } = validation.data;

    const customer = await prisma.customer.create({
      data: {
        name,
        phone,
        email,
        address,
        notes,
        tenantId,
      },
    });

    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (err) {
    console.error('Customers POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
