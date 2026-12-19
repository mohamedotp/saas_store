import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const tenantId = getTenantId(user);
    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: {
        id,
        tenantId,
      },
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            inventory: {
              include: {
                branch: true,
              },
            },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Product not found.' } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch (err) {
    console.error('Product GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    if (!checkPermission(user, 'DELETE', 'products')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to delete products.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const { id } = await params;

    const product = await prisma.product.findFirst({
      where: { id, tenantId },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Product not found.' } },
        { status: 404 }
      );
    }

    // Soft delete / Archive
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: { isArchived: true },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'PRODUCT_ARCHIVE',
        resource: 'Product',
        resourceId: id,
      },
    });

    return NextResponse.json({ success: true, data: updatedProduct });
  } catch (err) {
    console.error('Product DELETE error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
