import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const orderItemSchema = z.object({
  productVariantId: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
});

const createOrderSchema = z.object({
  customerId: z.string().nullable().optional(),
  discount: z.number().default(0),
  tax: z.number().default(0),
  paymentMethod: z.enum(['CASH', 'CARD', 'SPLIT']),
  paidAmount: z.number().nonnegative(),
  items: z.array(orderItemSchema).min(1),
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

    if (!checkPermission(user, 'READ', 'sales')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view sales.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '30');

    const orders = await prisma.order.findMany({
      where: { tenantId },
      include: {
        customer: true,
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
      take: limit,
    });

    return NextResponse.json({ success: true, data: orders });
  } catch (err) {
    console.error('Orders GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'sales')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to execute POS sales.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = createOrderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { customerId, discount, tax, paymentMethod, paidAmount, items } = validation.data;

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

    // Compute Subtotal & Total
    let subTotal = 0;
    const formattedItems = items.map((item) => {
      const itemTotal = item.quantity * item.unitPrice;
      subTotal += itemTotal;
      return {
        productVariantId: item.productVariantId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: itemTotal,
      };
    });

    const total = subTotal - discount + tax;
    const changeAmount = Math.max(0, paidAmount - total);
    const invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;

    const newOrder = await prisma.$transaction(async (tx) => {
      // 1. Check & Atomic Deduct Stock Inventory for each variant
      for (const item of items) {
        const inv = await tx.inventory.findUnique({
          where: {
            branchId_productVariantId: {
              branchId: mainBranch.id,
              productVariantId: item.productVariantId,
            },
          },
        });

        if (!inv) {
          throw new Error(`المنتج المحدد غير متاح بمخزن هذا الفرع.`);
        }

        // ATOMIC CONCURRENCY GUARD: Atomic update with condition quantity >= item.quantity
        const updatedCount = await tx.inventory.updateMany({
          where: {
            id: inv.id,
            quantity: { gte: item.quantity },
          },
          data: {
            quantity: { decrement: item.quantity },
          },
        });

        if (updatedCount.count === 0) {
          throw new Error(`الكمية المتاحة في المخزن غير كافية لإتمام البيع.`);
        }

        // Log Sale Movement (negative quantity for deduction)
        await tx.inventoryMovement.create({
          data: {
            productVariantId: item.productVariantId,
            branchId: mainBranch.id,
            type: 'SALE',
            quantity: -item.quantity,
            reason: `POS Sale Invoice #${invoiceNumber}`,
          },
        });
      }

      // 2. Create Order Record
      const order = await tx.order.create({
        data: {
          invoiceNumber,
          tenantId,
          branchId: mainBranch.id,
          customerId,
          cashierId: user.id,
          subTotal,
          discount,
          tax,
          total,
          paymentMethod,
          paidAmount,
          changeAmount,
          status: 'COMPLETED',
          items: {
            create: formattedItems,
          },
        },
      });

      // 3. Create Payment Record
      await tx.payment.create({
        data: {
          orderId: order.id,
          amount: Math.min(paidAmount, total),
          method: paymentMethod,
          status: 'SUCCESS',
        },
      });

      // 4. Earn Customer Loyalty Points (100 EGP = 10 Points)
      if (customerId) {
        const pointsEarned = Math.floor((total / 100) * 10);
        if (pointsEarned > 0) {
          await tx.customer.update({
            where: { id: customerId },
            data: {
              loyaltyPoints: { increment: pointsEarned },
            },
          });
        }
      }

      return tx.order.findUnique({
        where: { id: order.id },
        include: {
          customer: true,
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
        action: 'POS_SALE_COMPLETE',
        resource: 'Order',
        resourceId: newOrder.id,
        metadata: { invoiceNumber, total, paymentMethod },
      },
    });

    return NextResponse.json({ success: true, data: newOrder }, { status: 201 });
  } catch (err) {
    console.error('POS Checkout POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SALE_FAILED', message: err.message } },
      { status: 400 }
    );
  }
}
