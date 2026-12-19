import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { checkTenantLimit } from '@/lib/limits';
import { z } from 'zod';

const variantSchema = z.object({
  sku: z.string().min(2),
  barcode: z.string().nullable().optional(),
  costPrice: z.number().nonnegative(),
  sellingPrice: z.number().positive(),
  discountPrice: z.number().nullable().optional(),
  size: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  material: z.string().nullable().optional(),
  pattern: z.string().nullable().optional(),
  gender: z.string().nullable().optional(),
  season: z.string().nullable().optional(),
  length: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  weight: z.number().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  initialQuantity: z.number().default(0),
});

const createProductSchema = z.object({
  name: z.string().min(2),
  description: z.string().nullable().optional(),
  categoryId: z.string().nullable().optional(),
  brandId: z.string().nullable().optional(),
  unit: z.enum(['PIECE', 'METER', 'ROLL', 'SET', 'KG']).default('PIECE'),
  variants: z.array(variantSchema).min(1),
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

    if (!checkPermission(user, 'READ', 'products')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to view products.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const categoryId = searchParams.get('categoryId') || undefined;
    const brandId = searchParams.get('brandId') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where = {
      tenantId,
      isArchived: false,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { variants: { some: { sku: { contains: search, mode: 'insensitive' } } } },
              { variants: { some: { barcode: { contains: search, mode: 'insensitive' } } } },
            ],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(brandId ? { brandId } : {}),
    };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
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
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        products,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    console.error('Products GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'products')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'No permission to create products.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    // SERVER-SIDE SUBSCRIPTION LIMIT ENFORCEMENT
    const limitCheck = await checkTenantLimit(tenantId, 'products');
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'PLAN_LIMIT_REACHED',
            message: `لقد وصلت للحد الأقصى المسموح به للمنتجات في باقتك الحالية (${limitCheck.limit} منتج). يرجى الترقية لإضافة منتجات جديدة.`,
          },
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = createProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { name, description, categoryId, brandId, unit, variants } = validation.data;

    // Check Barcode Uniqueness scoped by tenant
    for (const v of variants) {
      if (v.barcode) {
        const existingBarcode = await prisma.productVariant.findFirst({
          where: {
            barcode: v.barcode,
            product: { tenantId },
          },
        });
        if (existingBarcode) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: 'DUPLICATE_BARCODE',
                message: `الباركود (${v.barcode}) مستخدم بالفعل لمنتج آخر داخل هذا المتجر.`,
              },
            },
            { status: 400 }
          );
        }
      }
    }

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

    const newProduct = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name,
          description,
          categoryId,
          brandId,
          unit,
          tenantId,
        },
      });

      for (const v of variants) {
        const createdVariant = await tx.productVariant.create({
          data: {
            productId: product.id,
            sku: v.sku,
            barcode: v.barcode,
            costPrice: v.costPrice,
            sellingPrice: v.sellingPrice,
            discountPrice: v.discountPrice,
            size: v.size,
            color: v.color,
            material: v.material,
            pattern: v.pattern,
            gender: v.gender,
            season: v.season,
            length: v.length,
            width: v.width,
            weight: v.weight,
            imageUrl: v.imageUrl,
          },
        });

        await tx.inventory.create({
          data: {
            branchId: mainBranch.id,
            productVariantId: createdVariant.id,
            quantity: v.initialQuantity,
          },
        });

        if (v.initialQuantity > 0) {
          await tx.inventoryMovement.create({
            data: {
              productVariantId: createdVariant.id,
              branchId: mainBranch.id,
              type: 'ADJUSTMENT',
              quantity: v.initialQuantity,
              reason: 'Initial stock creation',
            },
          });
        }
      }

      return tx.product.findUnique({
        where: { id: product.id },
        include: {
          category: true,
          brand: true,
          variants: {
            include: {
              inventory: true,
            },
          },
        },
      });
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'PRODUCT_CREATE',
        resource: 'Product',
        resourceId: newProduct.id,
        metadata: { productName: name, variantsCount: variants.length },
      },
    });

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
  } catch (err) {
    console.error('Products POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
