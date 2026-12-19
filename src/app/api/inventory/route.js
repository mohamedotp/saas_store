import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    if (!checkPermission(user, 'READ', 'inventory')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view inventory.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId') || undefined;
    const lowStockOnly = searchParams.get('lowStock') === 'true';

    // Query inventory items scoped by tenant's branches & variants
    const inventoryItems = await prisma.inventory.findMany({
      where: {
        branch: { tenantId },
        ...(branchId ? { branchId } : {}),
        ...(lowStockOnly ? { quantity: { lte: 5 } } : {}),
      },
      include: {
        branch: true,
        productVariant: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
          },
        },
      },
      orderBy: {
        quantity: 'asc',
      },
    });

    // Compute Valuation Metrics
    let totalCostValuation = 0;
    let totalRetailValuation = 0;
    let lowStockCount = 0;

    const formattedInventory = inventoryItems.map((item) => {
      const qty = parseFloat(item.quantity);
      const cost = parseFloat(item.productVariant.costPrice);
      const selling = parseFloat(item.productVariant.sellingPrice);

      totalCostValuation += qty * cost;
      totalRetailValuation += qty * selling;
      if (qty <= 5) lowStockCount++;

      return {
        id: item.id,
        branchId: item.branchId,
        branchName: item.branch.name,
        variantId: item.productVariantId,
        productName: item.productVariant.product.name,
        categoryName: item.productVariant.product.category?.name || 'غير مصنف',
        sku: item.productVariant.sku,
        barcode: item.productVariant.barcode,
        size: item.productVariant.size,
        color: item.productVariant.color,
        material: item.productVariant.material,
        unit: item.productVariant.product.unit,
        quantity: qty,
        costPrice: cost,
        sellingPrice: selling,
        stockStatus: qty === 0 ? 'OUT_OF_STOCK' : qty <= 5 ? 'LOW_STOCK' : 'IN_STOCK',
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        inventory: formattedInventory,
        summary: {
          totalItemsCount: formattedInventory.length,
          lowStockCount,
          totalCostValuation: Math.round(totalCostValuation * 100) / 100,
          totalRetailValuation: Math.round(totalRetailValuation * 100) / 100,
          potentialProfit: Math.round((totalRetailValuation - totalCostValuation) * 100) / 100,
        },
      },
    });
  } catch (err) {
    console.error('Inventory GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
