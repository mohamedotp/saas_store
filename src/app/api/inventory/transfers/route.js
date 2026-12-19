import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const transferItemSchema = z.object({
  productVariantId: z.string(),
  quantity: z.number().positive(),
});

const createTransferSchema = z.object({
  sourceBranchId: z.string(),
  targetBranchId: z.string(),
  notes: z.string().nullable().optional(),
  items: z.array(transferItemSchema).min(1),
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

    const transfers = await prisma.inventoryTransfer.findMany({
      where: { tenantId },
      include: {
        sourceBranch: true,
        targetBranch: true,
        items: {
          include: {
            productVariant: {
              include: {
                product: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: transfers });
  } catch (err) {
    console.error('Inventory Transfers GET error:', err);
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

    if (!checkPermission(user, 'UPDATE', 'inventory')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to transfer inventory.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = createTransferSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { sourceBranchId, targetBranchId, notes, items } = validation.data;

    if (sourceBranchId === targetBranchId) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_BRANCH', message: 'Source and target branches must be different.' } },
        { status: 400 }
      );
    }

    const transfer = await prisma.inventoryTransfer.create({
      data: {
        tenantId,
        sourceBranchId,
        targetBranchId,
        notes,
        status: 'REQUESTED',
        items: {
          create: items.map((i) => ({
            productVariantId: i.productVariantId,
            quantity: i.quantity,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ success: true, data: transfer }, { status: 201 });
  } catch (err) {
    console.error('Inventory Transfer POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
