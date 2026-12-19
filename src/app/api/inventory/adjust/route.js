import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const adjustSchema = z.object({
  branchId: z.string(),
  productVariantId: z.string(),
  newQuantity: z.number().nonnegative(),
  type: z.enum(['ADJUSTMENT', 'DAMAGED']).default('ADJUSTMENT'),
  reason: z.string().min(2),
});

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
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to adjust inventory.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = adjustSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { branchId, productVariantId, newQuantity, type, reason } = validation.data;

    // Verify branch belongs to tenant
    const branch = await prisma.branch.findFirst({
      where: { id: branchId, tenantId },
    });

    if (!branch) {
      return NextResponse.json(
        { success: false, error: { code: 'BRANCH_NOT_FOUND', message: 'Branch not found.' } },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // Find current inventory item
      let inventory = await tx.inventory.findUnique({
        where: {
          branchId_productVariantId: {
            branchId,
            productVariantId,
          },
        },
      });

      const previousQty = inventory ? parseFloat(inventory.quantity) : 0;
      const qtyDifference = newQuantity - previousQty;

      if (inventory) {
        inventory = await tx.inventory.update({
          where: { id: inventory.id },
          data: { quantity: newQuantity },
        });
      } else {
        inventory = await tx.inventory.create({
          data: {
            branchId,
            productVariantId,
            quantity: newQuantity,
          },
        });
      }

      // Create Movement record
      const movement = await tx.inventoryMovement.create({
        data: {
          productVariantId,
          branchId,
          type,
          quantity: qtyDifference,
          reason,
        },
      });

      return { inventory, movement, previousQty, newQuantity };
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'INVENTORY_ADJUST',
        resource: 'Inventory',
        resourceId: result.inventory.id,
        metadata: {
          previousQuantity: result.previousQty,
          newQuantity: result.newQuantity,
          type,
          reason,
        },
      },
    });

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (err) {
    console.error('Inventory Adjust POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
