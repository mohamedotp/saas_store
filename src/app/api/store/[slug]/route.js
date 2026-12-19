import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { supabaseClient } from '@/lib/safe-db';
import { INITIAL_SHIPPING_ZONES } from '@/lib/merchant-data';

function slugifyStoreName(name) {
  return (
    String(name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'my-store'
  );
}

export async function GET(_request, context) {
  try {
    const { slug } = await context.params;
    const { data: sbTenants } = await supabaseClient
      .from('Tenant')
      .select('*')
      .eq('status', 'ACTIVE')
      .order('createdAt', { ascending: false });

    const tenants =
      sbTenants && sbTenants.length > 0
        ? sbTenants
        : await prisma.tenant.findMany({
            where: { status: 'ACTIVE' },
            orderBy: { createdAt: 'desc' },
          });

    const tenant =
      tenants.find(
        (t) =>
          t.subdomain === slug ||
          slugifyStoreName(t.name) === slug ||
          t.id === slug
      ) ||
      tenants[0] ||
      null;

    if (!tenant) {
      return NextResponse.json({
        success: true,
        data: { store: null, products: [], categories: [], promotions: [] },
      });
    }

    const [products, categories, promotions] = await Promise.all([
      prisma.product.findMany({
        where: { tenantId: tenant.id, isArchived: false },
        include: { category: true, variants: { include: { inventory: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.category.findMany({
        where: { tenantId: tenant.id },
        orderBy: { name: 'asc' },
      }),
      prisma.promotion
        .findMany({
          where: { tenantId: tenant.id, isActive: true },
        })
        .catch(() => []),
    ]);

    const mappedProducts = products.map((p) => {
      const v = p.variants[0];
      const stock = p.variants.reduce(
        (sum, vr) => sum + vr.inventory.reduce((s, inv) => s + Number(inv.quantity || 0), 0),
        0
      );
      return {
        id: p.id,
        variantId: v?.id || p.id,
        name: p.name,
        description: p.description || '',
        categoryName: p.category?.name || 'عام',
        price: Number(v?.sellingPrice || 0),
        compareAtPrice: Number(v?.discountPrice || 0),
        stock,
        image: v?.imageUrl || '',
        sizes: [...new Set(p.variants.map((vr) => vr.size).filter(Boolean))],
        colors: [...new Set(p.variants.map((vr) => vr.color).filter(Boolean))],
      };
    });

    const shippingZones =
      Array.isArray(tenant.shippingZones) && tenant.shippingZones.length > 0
        ? tenant.shippingZones.filter((z) => z.active !== false)
        : INITIAL_SHIPPING_ZONES;

    return NextResponse.json({
      success: true,
      data: {
        store: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.subdomain || slugifyStoreName(tenant.name),
          description: tenant.description || '',
          logoText: tenant.logoText || tenant.name.trim()[0] || 'م',
          logoColor: tenant.logoColor || '#059669',
          phone: tenant.phone || '',
          whatsapp: tenant.whatsapp || '',
          email: tenant.email || '',
          address: tenant.address || 'مصر',
          shippingZones,
          storeSchema: tenant.storeSchema || null,
        },
        products: mappedProducts,
        categories: categories.map((c) => ({ id: c.id, name: c.name })),
        promotions: promotions.map((pr) => ({
          id: pr.id,
          code: (pr.code || pr.name).toUpperCase(),
          type: pr.type,
          value: Number(pr.value || 0),
        })),
      },
    });
  } catch (err) {
    console.error('Public store GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
