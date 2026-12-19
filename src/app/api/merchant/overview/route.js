import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { supabaseClient } from '@/lib/safe-db';
import { normalizePlanKey } from '@/lib/plans';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const tenantId = getTenantId(user);
    if (!tenantId) {
      return NextResponse.json({
        success: true,
        data: {
          user: { id: user.id, name: user.name, email: user.email, role: user.role },
          store: null,
          products: [],
          categories: [],
          orders: [],
          customers: [],
          promotions: [],
          notifications: [],
          plan: 'FREE',
          subscription: null,
        },
      });
    }

    const safeQuery = async (promise, fallback) => {
      try {
        return await promise;
      } catch (e) {
        console.warn('Overview partial query skipped:', e.code || e.message);
        return fallback;
      }
    };

    const [tenantRow, products, categories, orders, customers, promotions, notifications, subscription] =
      await Promise.all([
        safeQuery(
          supabaseClient.from('Tenant').select('*').eq('id', tenantId).single().then((r) => r.data),
          null
        ),
        safeQuery(
          prisma.product.findMany({
            where: { tenantId, isArchived: false },
            include: {
              category: true,
              variants: { include: { inventory: true } },
            },
            orderBy: { createdAt: 'desc' },
          }),
          []
        ),
        safeQuery(
          prisma.category.findMany({
            where: { tenantId },
            include: { _count: { select: { products: true } } },
            orderBy: { name: 'asc' },
          }),
          []
        ),
        safeQuery(
          prisma.order.findMany({
            where: { tenantId },
            include: {
              customer: { select: { id: true, name: true, phone: true, email: true, address: true } },
              items: { include: { productVariant: { include: { product: true } } } },
              payments: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 50,
          }),
          []
        ),
        safeQuery(
          prisma.customer.findMany({
            where: { tenantId },
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
              address: true,
              orders: { select: { id: true, total: true, createdAt: true } },
            },
            orderBy: { createdAt: 'desc' },
          }),
          []
        ),
        safeQuery(
          prisma.promotion.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
          }),
          []
        ),
        safeQuery(
          prisma.notification.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
            take: 15,
          }),
          []
        ),
        safeQuery(
          prisma.subscription.findFirst({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
          }),
          null
        ),
      ]);

    const mappedProducts = products.map((p) => {
      const firstVariant = p.variants[0];
      const totalStock = p.variants.reduce(
        (sum, v) => sum + v.inventory.reduce((s, inv) => s + Number(inv.quantity || 0), 0),
        0
      );
      const sizes = [...new Set(p.variants.map((v) => v.size).filter(Boolean))];
      const colors = [...new Set(p.variants.map((v) => v.color).filter(Boolean))];
      return {
        id: p.id,
        name: p.name,
        sku: firstVariant?.sku || '',
        categoryId: p.categoryId || '',
        categoryName: p.category?.name || 'عام',
        price: Number(firstVariant?.sellingPrice || 0),
        compareAtPrice: Number(firstVariant?.discountPrice || 0),
        stock: totalStock,
        status: totalStock <= 0 ? 'draft' : totalStock <= 5 ? 'low_stock' : 'active',
        image: firstVariant?.imageUrl || '',
        sizes,
        colors,
        soldCount: 0,
      };
    });

    const mappedCategories = categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: '',
      image: '',
      productCount: c._count?.products || 0,
      status: 'active',
    }));

    const mappedOrders = orders.map((o) => ({
      id: o.invoiceNumber || o.id.slice(0, 8),
      rawId: o.id,
      customerId: o.customerId || '',
      customerName: o.customer?.name || 'عميل مباشر',
      customerPhone: o.customer?.phone || '—',
      customerEmail: o.customer?.email || '—',
      city: o.customer?.address || 'مصر',
      address: o.customer?.address || '—',
      date: o.createdAt.toISOString().slice(0, 10),
      paymentMethod: o.paymentMethod || o.payments?.[0]?.method || 'CASH',
      paymentStatus: o.payments?.length || Number(o.paidAmount || 0) > 0 ? 'paid' : 'pending',
      shippingStatus:
        o.status === 'COMPLETED'
          ? 'delivered'
          : o.status === 'SHIPPED'
          ? 'shipped'
          : 'pending',
      status:
        o.status === 'COMPLETED'
          ? 'delivered'
          : o.status === 'SHIPPED'
          ? 'shipped'
          : o.status === 'CANCELLED'
          ? 'cancelled'
          : 'pending',
      shippingFee: 0,
      items: o.items.map((item) => ({
        name: item.productVariant?.product?.name || 'منتج',
        qty: Number(item.quantity || 1),
        price: Number(item.unitPrice || 0),
        variant: [item.productVariant?.size, item.productVariant?.color].filter(Boolean).join(' / '),
      })),
      total: Number(o.total || 0),
    }));

    const mappedCustomers = customers.map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone || '—',
      email: c.email || '—',
      city: c.address || 'مصر',
      ordersCount: c.orders.length,
      totalSpent: c.orders.reduce((s, o) => s + Number(o.total || 0), 0),
      lastOrderDate: c.orders[0]?.createdAt?.toISOString().slice(0, 10) || '—',
    }));

    const mappedPromotions = promotions.map((pr) => ({
      id: pr.id,
      code: pr.code || pr.name,
      type: pr.type === 'PERCENTAGE' ? 'percentage' : 'fixed',
      value: Number(pr.value || 0),
      minOrder: Number(pr.minOrderAmount || 0),
      usageCount: 0,
      usageLimit: 100,
      expiresAt: pr.endDate ? pr.endDate.toISOString().slice(0, 10) : 'مفتوح',
      active: pr.isActive,
    }));

    const mappedNotifications = notifications.map((n) => ({
      id: n.id,
      title: n.title,
      desc: n.message,
      time: n.createdAt.toISOString().slice(0, 10),
      unread: !n.isRead,
    }));

    const tenant = tenantRow || (await safeQuery(prisma.tenant.findUnique({ where: { id: tenantId } }), null));
    const planKey = normalizePlanKey(subscription?.plan || 'FREE');
    const storeSlug =
      tenant?.subdomain ||
      (tenant?.name || 'my-store')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      'my-store';

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        store: tenant
          ? {
              id: tenant.id,
              name: tenant.name,
              category: tenant.type === 'HOME_FURNISHING' ? 'furniture' : 'fashion',
              categoryLabel: tenant.type === 'HOME_FURNISHING' ? 'أثاث ومفروشات' : 'ملابس وأزياء',
              description: tenant.description || '',
              subdomain: storeSlug,
              customDomain: '',
              status: tenant.status === 'ACTIVE' ? 'active' : 'maintenance',
              logoText: tenant.logoText || tenant.name.trim()[0] || 'م',
              logoColor: tenant.logoColor || '#059669',
              phone: tenant.phone || '',
              whatsapp: tenant.whatsapp || '',
              email: tenant.email || user.email || '',
              address: tenant.address || 'مصر',
              shippingZones: tenant.shippingZones || null,
              storeSchema: tenant.storeSchema || null,
              planId: planKey.toLowerCase(),
              renewalDate: subscription?.currentPeriodEnd
                ? subscription.currentPeriodEnd.toISOString().slice(0, 10)
                : '—',
            }
          : null,
        products: mappedProducts,
        categories: mappedCategories,
        orders: mappedOrders,
        customers: mappedCustomers,
        promotions: mappedPromotions,
        notifications: mappedNotifications,
        plan: planKey,
        subscription,
      },
    });
  } catch (err) {
    console.error('Merchant overview GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
