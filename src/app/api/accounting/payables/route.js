import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    if (!checkPermission(user, 'READ', 'reports')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view accounting.' } },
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
            billNumber: true,
            total: true,
            paidAmount: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    let totalPayables = 0;

    const payables = suppliers
      .map((sup) => {
        const totalPurchased = sup.purchases.reduce((acc, p) => acc + parseFloat(p.total || 0), 0);
        const totalPaid = sup.purchases.reduce((acc, p) => acc + parseFloat(p.paidAmount || 0), 0);
        const remainingPayable = totalPurchased - totalPaid;

        if (remainingPayable > 0) {
          totalPayables += remainingPayable;
          return {
            supplierId: sup.id,
            supplierName: sup.name,
            phone: sup.phone,
            totalPurchased: Math.round(totalPurchased * 100) / 100,
            totalPaid: Math.round(totalPaid * 100) / 100,
            remainingPayable: Math.round(remainingPayable * 100) / 100,
            pendingBills: sup.purchases
              .filter((p) => parseFloat(p.total) > parseFloat(p.paidAmount))
              .map((p) => ({
                billNumber: p.billNumber,
                total: parseFloat(p.total),
                paidAmount: parseFloat(p.paidAmount),
                remaining: parseFloat(p.total) - parseFloat(p.paidAmount),
                createdAt: p.createdAt,
              })),
          };
        }
        return null;
      })
      .filter(Boolean);

    return NextResponse.json({
      success: true,
      data: {
        payables,
        totalPayables: Math.round(totalPayables * 100) / 100,
      },
    });
  } catch (err) {
    console.error('Payables GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
