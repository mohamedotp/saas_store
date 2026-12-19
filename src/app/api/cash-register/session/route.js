import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const openSessionSchema = z.object({
  openingBalance: z.number().nonnegative(),
});

const closeSessionSchema = z.object({
  actualBalance: z.number().nonnegative(),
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

    // Find user's active open session
    const activeSession = await prisma.cashRegisterSession.findFirst({
      where: {
        userId: user.id,
        status: 'OPEN',
      },
      include: {
        register: {
          include: {
            branch: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: activeSession });
  } catch (err) {
    console.error('Register Session GET error:', err);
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

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = openSessionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { openingBalance } = validation.data;

    // Check if user already has an open session
    const existingOpen = await prisma.cashRegisterSession.findFirst({
      where: { userId: user.id, status: 'OPEN' },
    });

    if (existingOpen) {
      return NextResponse.json({ success: true, data: existingOpen });
    }

    // Get tenant's main branch & register
    let branch = await prisma.branch.findFirst({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
    });

    let register = await prisma.cashRegister.findFirst({
      where: { branchId: branch.id },
    });

    if (!register) {
      register = await prisma.cashRegister.create({
        data: {
          name: 'الكاشير الرئيسي (Main POS Register)',
          branchId: branch.id,
        },
      });
    }

    const session = await prisma.cashRegisterSession.create({
      data: {
        registerId: register.id,
        userId: user.id,
        openingBalance,
        status: 'OPEN',
      },
      include: {
        register: true,
      },
    });

    return NextResponse.json({ success: true, data: session }, { status: 201 });
  } catch (err) {
    console.error('Register Session POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = closeSessionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { actualBalance } = validation.data;

    const activeSession = await prisma.cashRegisterSession.findFirst({
      where: { userId: user.id, status: 'OPEN' },
    });

    if (!activeSession) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_OPEN_SESSION', message: 'No open register shift found.' } },
        { status: 404 }
      );
    }

    // Calculate cash sales made during this shift
    const cashOrders = await prisma.order.aggregate({
      where: {
        cashierId: user.id,
        paymentMethod: 'CASH',
        createdAt: {
          gte: activeSession.openedAt,
        },
        status: 'COMPLETED',
      },
      _sum: {
        total: true,
      },
    });

    const cashSalesTotal = cashOrders._sum.total ? parseFloat(cashOrders._sum.total) : 0;
    const openingBalance = parseFloat(activeSession.openingBalance);
    const expectedBalance = openingBalance + cashSalesTotal;
    const difference = actualBalance - expectedBalance;

    const closedSession = await prisma.cashRegisterSession.update({
      where: { id: activeSession.id },
      data: {
        closedAt: new Date(),
        closingBalance: expectedBalance,
        actualBalance,
        difference,
        status: 'CLOSED',
      },
    });

    return NextResponse.json({ success: true, data: closedSession });
  } catch (err) {
    console.error('Register Session PATCH error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
