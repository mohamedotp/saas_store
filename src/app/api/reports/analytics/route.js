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
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view financial reports.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    // 1. Fetch completed orders with items & variant cost prices
    const orders = await prisma.order.findMany({
      where: { tenantId, status: 'COMPLETED' },
      include: {
        items: {
          include: {
            productVariant: true,
          },
        },
      },
    });

    // 2. Fetch operational expenses
    const expenses = await prisma.expense.findMany({
      where: { tenantId },
    });

    // 3. Compute Revenue, COGS, Expenses
    let totalRevenue = 0;
    let totalCOGS = 0;

    const productSalesMap = {};

    orders.forEach((o) => {
      totalRevenue += parseFloat(o.total);
      o.items.forEach((item) => {
        const qty = parseFloat(item.quantity);
        const cost = parseFloat(item.productVariant.costPrice);
        totalCOGS += qty * cost;

        const prodId = item.productVariant.productId;
        if (!productSalesMap[prodId]) {
          productSalesMap[prodId] = { quantity: 0, revenue: 0 };
        }
        productSalesMap[prodId].quantity += qty;
        productSalesMap[prodId].revenue += qty * parseFloat(item.unitPrice);
      });
    });

    const totalExpenses = expenses.reduce((acc, e) => acc + parseFloat(e.amount), 0);
    const grossProfit = totalRevenue - totalCOGS;
    const netProfit = grossProfit - totalExpenses;

    // 4. Calculate 7-day Sales Trend
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const dayTotal = orders
        .filter((o) => o.createdAt.toISOString().split('T')[0] === dateStr)
        .reduce((acc, o) => acc + parseFloat(o.total), 0);

      last7Days.push({
        date: dateStr,
        dayName: d.toLocaleDateString('ar-EG', { weekday: 'short' }),
        revenue: Math.round(dayTotal * 100) / 100,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalRevenue: Math.round(totalRevenue * 100) / 100,
          totalCOGS: Math.round(totalCOGS * 100) / 100,
          grossProfit: Math.round(grossProfit * 100) / 100,
          totalExpenses: Math.round(totalExpenses * 100) / 100,
          netProfit: Math.round(netProfit * 100) / 100,
          profitMargin: totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 10000) / 100 : 0,
        },
        salesTrend: last7Days,
      },
    });
  } catch (err) {
    console.error('Reports Analytics GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
