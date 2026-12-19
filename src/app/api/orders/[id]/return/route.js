import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const returnItemSchema = z.object({
  productVariantId: z.string(),
  quantity: z.number().positive(),
});

const returnOrderSchema = z.object({
  items: z.array(returnItemSchema).min(1),
  refundMethod: z.enum(['CASH', 'CARD', 'STORE_CREDIT']).default('CASH'),
  reason: z.string().default('مرتجع مبيعات جزئي (Partial Sales Return)'),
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

    if (!checkPermission(user, 'UPDATE', 'sales')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to process returns.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const { id: orderId } = await params;
    const body = await request.json();
    const validation = returnOrderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { items, refundMethod, reason } = validation.data;

    const order = await prisma.order.findFirst({
      where: { id: orderId, tenantId },
      include: {
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Order not found.' } },
        { status: 404 }
      );
    }

    let totalRefundAmount = 0;

    const result = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        const orderItem = order.items.find((i) => i.productVariantId === item.productVariantId);
        if (!orderItem) {
          throw new Error('Item not found in original order.');
        }

        const remainingQty = parseFloat(orderItem.quantity) - parseFloat(orderItem.returnedQuantity || 0);
        if (item.quantity > remainingQty) {
          throw new Error(`Cannot return more than remaining order quantity (${remainingQty}).`);
        }

        const refundPrice = item.quantity * parseFloat(orderItem.unitPrice);
        totalRefundAmount += refundPrice;

        // 1. Update OrderItem returnedQuantity
        await tx.orderItem.update({
          where: { id: orderItem.id },
          data: {
            returnedQuantity: { increment: item.quantity },
          },
        });

        // 2. Restore Inventory Stock
        let inv = await tx.inventory.findUnique({
          where: {
            branchId_productVariantId: {
              branchId: order.branchId,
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
              branchId: order.branchId,
              productVariantId: item.productVariantId,
              quantity: item.quantity,
            },
          });
        }

        // 3. Log Return Movement
        await tx.inventoryMovement.create({
          data: {
            productVariantId: item.productVariantId,
            branchId: order.branchId,
            type: 'RETURN',
            quantity: item.quantity,
            reason: `${reason} - Invoice #${order.invoiceNumber}`,
          },
        });
      }

      // 4. Handle Customer Store Credit if requested
      if (refundMethod === 'STORE_CREDIT' && order.customerId) {
        await tx.customer.update({
          where: { id: order.customerId },
          data: {
            storeCredit: { increment: totalRefundAmount },
          },
        });
      }

      // 5. Update Order Status
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'PARTIAL_RETURN',
        },
      });

      return { order: updatedOrder, totalRefundAmount };
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'ORDER_RETURN_PARTIAL',
        resource: 'Order',
        resourceId: orderId,
        metadata: { invoiceNumber: order.invoiceNumber, totalRefundAmount, refundMethod },
      },
    });

    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error('Order Return POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
