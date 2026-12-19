import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const purchaseItemSchema = z.object({
  productVariantId: z.string(),
  quantity: z.number().positive(),
  costPrice: z.number().nonnegative(),
});

const createPurchaseSchema = z.object({
  billNumber: z.string().min(1),
  supplierId: z.string(),
  discount: z.number().default(0),
  paidAmount: z.number().default(0),
  items: z.array(purchaseItemSchema).min(1),
});

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    if (!checkPermission(user, 'READ', 'purchases')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view purchases.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    const purchases = await prisma.purchase.findMany({
      where: { tenantId },
      include: {
        supplier: true,
        items: {
          include: {
            productVariant: {
              include: {
                product: true,
              },
            },
          },
        },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: purchases });
  } catch (err) {
    console.error('Purchases GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'purchases')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to create purchase bills.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = createPurchaseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { billNumber, supplierId, discount, paidAmount, items } = validation.data;

    // Get tenant's main branch
    const mainBranch = await prisma.branch.findFirst({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
    });

    if (!mainBranch) {
      return NextResponse.json(
        { success: false, error: { code: 'BRANCH_NOT_FOUND', message: 'Main branch not found.' } },
        { status: 404 }
      );
    }

    // Calculate subTotal & Total
    let subTotal = 0;
    const formattedItems = items.map((item) => {
      const itemTotal = item.quantity * item.costPrice;
      subTotal += itemTotal;
      return {
        productVariantId: item.productVariantId,
        quantity: item.quantity,
        costPrice: item.costPrice,
        totalPrice: itemTotal,
      };
    });

    const total = subTotal - discount;
    const status = paidAmount >= total ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'UNPAID';

    const newPurchase = await prisma.$transaction(async (tx) => {
      // 1. Create Purchase record
      const purchase = await tx.purchase.create({
        data: {
          billNumber,
          tenantId,
          supplierId,
          subTotal,
          discount,
          total,
          paidAmount,
          status,
          items: {
            create: formattedItems,
          },
        },
      });

      // 2. Create Payment record if paidAmount > 0
      if (paidAmount > 0) {
        await tx.payment.create({
          data: {
            purchaseId: purchase.id,
            amount: paidAmount,
            method: 'CASH',
            status: 'SUCCESS',
          },
        });
      }

      // 3. Increment Branch Inventory & Create InventoryMovements
      for (const item of items) {
        let inv = await tx.inventory.findUnique({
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
              quantity: { increment: item.quantity },
            },
          });
        } else {
          await tx.inventory.create({
            data: {
              branchId: mainBranch.id,
              productVariantId: item.productVariantId,
              quantity: item.quantity,
            },
          });
        }

        // Log Movement
        await tx.inventoryMovement.create({
          data: {
            productVariantId: item.productVariantId,
            branchId: mainBranch.id,
            type: 'PURCHASE',
            quantity: item.quantity,
            reason: `Purchase Bill #${billNumber}`,
          },
        });
      }

      return tx.purchase.findUnique({
        where: { id: purchase.id },
        include: {
          supplier: true,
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
      });
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'PURCHASE_CREATE',
        resource: 'Purchase',
        resourceId: newPurchase.id,
        metadata: { billNumber, total, paidAmount },
      },
    });

    return NextResponse.json({ success: true, data: newPurchase }, { status: 201 });
  } catch (err) {
    console.error('Purchases POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
