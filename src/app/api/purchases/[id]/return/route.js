import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const returnItemSchema = z.object({
  productVariantId: z.string(),
  quantity: z.number().positive(),
  costPrice: z.number().nonnegative(),
});

const purchaseReturnSchema = z.object({
  items: z.array(returnItemSchema).min(1),
  reason: z.string().default('مرتجع شراء للمورد (Purchase Return)'),
});

export async function POST(request, { params }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    if (!checkPermission(user, 'UPDATE', 'purchases')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to return purchases.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const { id: purchaseId } = await params;
    const body = await request.json();
    const validation = purchaseReturnSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { items, reason } = validation.data;

    const purchase = await prisma.purchase.findFirst({
      where: { id: purchaseId, tenantId },
    });

    if (!purchase) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Purchase bill not found.' } },
        { status: 404 }
      );
    }

    const mainBranch = await prisma.branch.findFirst({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
    });

    let totalReturnAmount = 0;
    const formattedReturnItems = items.map((i) => {
      const lineTotal = i.quantity * i.costPrice;
      totalReturnAmount += lineTotal;
      return {
        productVariantId: i.productVariantId,
        quantity: i.quantity,
        costPrice: i.costPrice,
        totalPrice: lineTotal,
      };
    });

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create PurchaseReturn Record
      const pReturn = await tx.purchaseReturn.create({
        data: {
          purchaseId: purchase.id,
          tenantId,
          supplierId: purchase.supplierId,
          totalAmount: totalReturnAmount,
          reason,
          items: {
            create: formattedReturnItems,
          },
        },
      });

      // 2. Deduct Inventory Stock for returned items
      for (const item of items) {
        const inv = await tx.inventory.findUnique({
          where: {
            branchId_productVariantId: {
              branchId: mainBranch.id,
              productVariantId: item.productVariantId,
            },
          },
        });

        if (inv) {
          await tx.inventory.update({
            where: { id: inv.id },
            data: {
              quantity: { decrement: item.quantity },
            },
          });
        }

        // Log Movement
        await tx.inventoryMovement.create({
          data: {
            productVariantId: item.productVariantId,
            branchId: mainBranch.id,
            type: 'PURCHASE_RETURN',
            quantity: -item.quantity,
            reason: `${reason} - Bill #${purchase.billNumber}`,
          },
        });
      }

      return pReturn;
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'PURCHASE_RETURN_CREATE',
        resource: 'PurchaseReturn',
        resourceId: result.id,
        metadata: { billNumber: purchase.billNumber, totalReturnAmount },
      },
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (err) {
    console.error('Purchase Return POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
