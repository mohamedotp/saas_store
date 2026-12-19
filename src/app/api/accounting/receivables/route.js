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

    const customers = await prisma.customer.findMany({
      where: { tenantId },
      include: {
        orders: {
          where: { status: { not: 'CANCELLED' } },
          select: {
            id: true,
            invoiceNumber: true,
            total: true,
            paidAmount: true,
            createdAt: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    let totalReceivables = 0;

    const receivables = customers
      .map((cust) => {
        const totalInvoiced = cust.orders.reduce((acc, o) => acc + parseFloat(o.total || 0), 0);
        const totalPaid = cust.orders.reduce((acc, o) => acc + parseFloat(o.paidAmount || 0), 0);
        const remainingDebt = totalInvoiced - totalPaid;

        if (remainingDebt > 0) {
          totalReceivables += remainingDebt;
          return {
            customerId: cust.id,
            customerName: cust.name,
            phone: cust.phone,
            totalInvoiced: Math.round(totalInvoiced * 100) / 100,
            totalPaid: Math.round(totalPaid * 100) / 100,
            remainingDebt: Math.round(remainingDebt * 100) / 100,
            unpaidInvoices: cust.orders
              .filter((o) => parseFloat(o.total) > parseFloat(o.paidAmount))
              .map((o) => ({
                invoiceNumber: o.invoiceNumber,
                total: parseFloat(o.total),
                paidAmount: parseFloat(o.paidAmount),
                remaining: parseFloat(o.total) - parseFloat(o.paidAmount),
                createdAt: o.createdAt,
              })),
          };
        }
        return null;
      })
      .filter(Boolean);

    return NextResponse.json({
      success: true,
      data: {
        receivables,
        totalReceivables: Math.round(totalReceivables * 100) / 100,
      },
    });
  } catch (err) {
    console.error('Receivables GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
