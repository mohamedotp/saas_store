import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const updateStatusSchema = z.object({
  status: z.enum(['APPROVED', 'IN_TRANSIT', 'RECEIVED', 'CANCELLED']),
});

export async function PATCH(request, { params }) {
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
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to update transfer status.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const { id } = await params;
    const body = await request.json();
    const validation = updateStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { status: nextStatus } = validation.data;

    const transfer = await prisma.inventoryTransfer.findFirst({
      where: { id, tenantId },
      include: {
        items: true,
      },
    });

    if (!transfer) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Transfer request not found.' } },
        { status: 404 }
      );
    }

    const updatedTransfer = await prisma.$transaction(async (tx) => {
      // If transitioning to IN_TRANSIT: Deduct from Source Branch
      if (nextStatus === 'IN_TRANSIT' && transfer.status !== 'IN_TRANSIT') {
        for (const item of transfer.items) {
          const inv = await tx.inventory.findUnique({
            where: {
              branchId_productVariantId: {
                branchId: transfer.sourceBranchId,
                productVariantId: item.productVariantId,
              },
            },
          });

          if (inv) {
            await tx.inventory.update({
              where: { id: inv.id },
              data: { quantity: { decrement: item.quantity } },
            });
          }

          // Log Movement
          await tx.inventoryMovement.create({
            data: {
              productVariantId: item.productVariantId,
              branchId: transfer.sourceBranchId,
              type: 'TRANSFER_OUT',
              quantity: -item.quantity,
              reason: `Transfer to Target Branch #${transfer.id.slice(0, 8)}`,
            },
          });
        }
      }

      // If transitioning to RECEIVED: Add to Target Branch
      if (nextStatus === 'RECEIVED' && transfer.status !== 'RECEIVED') {
        for (const item of transfer.items) {
          let inv = await tx.inventory.findUnique({
            where: {
              branchId_productVariantId: {
                branchId: transfer.targetBranchId,
                productVariantId: item.productVariantId,
              },
            },
          });

          if (inv) {
            await tx.inventory.update({
              where: { id: inv.id },
              data: { quantity: { increment: item.quantity } },
            });
          } else {
            await tx.inventory.create({
              data: {
                branchId: transfer.targetBranchId,
                productVariantId: item.productVariantId,
                quantity: item.quantity,
              },
            });
          }

          // Log Movement
          await tx.inventoryMovement.create({
            data: {
              productVariantId: item.productVariantId,
              branchId: transfer.targetBranchId,
              type: 'TRANSFER_IN',
              quantity: item.quantity,
              reason: `Transfer from Source Branch #${transfer.id.slice(0, 8)}`,
            },
          });
        }
      }

      return tx.inventoryTransfer.update({
        where: { id: transfer.id },
        data: { status: nextStatus },
      });
    });

    return NextResponse.json({ success: true, data: updatedTransfer });
  } catch (err) {
    console.error('Inventory Transfer PATCH error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
