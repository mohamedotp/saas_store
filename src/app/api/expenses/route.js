import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const createExpenseSchema = z.object({
  category: z.string().min(2),
  amount: z.number().positive(),
  note: z.string().nullable().optional(),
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

    if (!checkPermission(user, 'READ', 'expenses')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view expenses.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    const expenses = await prisma.expense.findMany({
      where: { tenantId },
      include: {
        branch: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalExpenses = expenses.reduce((acc, e) => acc + parseFloat(e.amount), 0);

    return NextResponse.json({
      success: true,
      data: {
        expenses,
        totalExpenses: Math.round(totalExpenses * 100) / 100,
      },
    });
  } catch (err) {
    console.error('Expenses GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'expenses')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to add expenses.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = createExpenseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { category, amount, note } = validation.data;

    // Get tenant main branch
    const mainBranch = await prisma.branch.findFirst({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
    });

    const expense = await prisma.expense.create({
      data: {
        category,
        amount,
        note,
        tenantId,
        branchId: mainBranch.id,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'EXPENSE_CREATE',
        resource: 'Expense',
        resourceId: expense.id,
        metadata: { category, amount },
      },
    });

    return NextResponse.json({ success: true, data: expense }, { status: 201 });
  } catch (err) {
    console.error('Expenses POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
