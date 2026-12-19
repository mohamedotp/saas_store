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

    // 1. Fetch Register Sessions for Opening Cash
    const sessions = await prisma.cashRegisterSession.findMany({
      where: { register: { branch: { tenantId } } },
    });

    const openingCash = sessions.reduce((acc, s) => acc + parseFloat(s.openingBalance || 0), 0);

    // 2. Fetch Cash Sales Orders
    const cashOrders = await prisma.order.findMany({
      where: { tenantId, paymentMethod: 'CASH', status: 'COMPLETED' },
    });

    const cashSalesTotal = cashOrders.reduce((acc, o) => acc + parseFloat(o.total || 0), 0);

    // 3. Fetch Customer Receivables Collections (Payments on Orders)
    const customerPayments = await prisma.payment.findMany({
      where: { order: { tenantId }, method: 'CASH', status: 'SUCCESS' },
    });

    const customerCollections = customerPayments.reduce((acc, p) => acc + parseFloat(p.amount || 0), 0);

    // 4. Fetch Operational Expenses
    const expenses = await prisma.expense.findMany({
      where: { tenantId },
    });

    const totalExpenses = expenses.reduce((acc, e) => acc + parseFloat(e.amount || 0), 0);

    // 5. Fetch Supplier Payments Made
    const supplierPayments = await prisma.payment.findMany({
      where: { purchase: { tenantId }, status: 'SUCCESS' },
    });

    const totalSupplierPayments = supplierPayments.reduce((acc, p) => acc + parseFloat(p.amount || 0), 0);

    // Calculate Net Closing Cash Position
    const netCashFlow = cashSalesTotal + customerCollections - totalExpenses - totalSupplierPayments;
    const closingCash = openingCash + netCashFlow;

    return NextResponse.json({
      success: true,
      data: {
        openingCash: Math.round(openingCash * 100) / 100,
        cashSales: Math.round(cashSalesTotal * 100) / 100,
        customerCollections: Math.round(customerCollections * 100) / 100,
        totalExpenses: Math.round(totalExpenses * 100) / 100,
        supplierPayments: Math.round(totalSupplierPayments * 100) / 100,
        netCashFlow: Math.round(netCashFlow * 100) / 100,
        closingCash: Math.round(closingCash * 100) / 100,
      },
    });
  } catch (err) {
    console.error('Cash Flow GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
