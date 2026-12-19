import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const createSupplierSchema = z.object({
  name: z.string().min(2),
  phone: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  address: z.string().nullable().optional(),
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

    if (!checkPermission(user, 'READ', 'suppliers')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view suppliers.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    const suppliers = await prisma.supplier.findMany({
      where: { tenantId },
      include: {
        purchases: {
          select: {
            id: true,
            total: true,
            paidAmount: true,
            status: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    const formattedSuppliers = suppliers.map((sup) => {
      const totalPurchases = sup.purchases.reduce((acc, p) => acc + parseFloat(p.total), 0);
      const totalPaid = sup.purchases.reduce((acc, p) => acc + parseFloat(p.paidAmount), 0);
      const outstandingBalance = totalPurchases - totalPaid;

      return {
        id: sup.id,
        name: sup.name,
        phone: sup.phone,
        email: sup.email,
        address: sup.address,
        purchasesCount: sup.purchases.length,
        totalPurchasesAmount: Math.round(totalPurchases * 100) / 100,
        outstandingBalance: Math.round(outstandingBalance * 100) / 100,
        createdAt: sup.createdAt,
      };
    });

    return NextResponse.json({ success: true, data: formattedSuppliers });
  } catch (err) {
    console.error('Suppliers GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'suppliers')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to add suppliers.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = createSupplierSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { name, phone, email, address } = validation.data;

    const supplier = await prisma.supplier.create({
      data: {
        name,
        phone,
        email,
        address,
        tenantId,
      },
    });

    return NextResponse.json({ success: true, data: supplier }, { status: 201 });
  } catch (err) {
    console.error('Suppliers POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
