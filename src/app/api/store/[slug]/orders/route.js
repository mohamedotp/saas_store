import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { supabaseClient } from '@/lib/safe-db';

function slugifyStoreName(name) {
  return (
    String(name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'my-store'
  );
}

export async function POST(request, context) {
  try {
    const { slug } = await context.params;
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      city,
      address,
      paymentMethod = 'CASH',
      items = [],
      discount = 0,
      shippingFee = 60,
    } = body;

    if (!customerName?.trim() || !customerPhone?.trim() || !items.length) {
      return NextResponse.json(
        { success: false, error: { message: 'يرجى إدخال بيانات العميل وإضافة منتجات للسلة.' } },
        { status: 400 }
      );
    }

    const { data: sbTenants } = await supabaseClient
      .from('Tenant')
      .select('id, name, subdomain, ownerId, status, createdAt')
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
        (t) => t.subdomain === slug || slugifyStoreName(t.name) === slug || t.id === slug
      ) || tenants[0];

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: { message: 'المتجر غير موجود.' } },
        { status: 404 }
      );
    }

    const [branch, ownerUser] = await Promise.all([
      prisma.branch.findFirst({ where: { tenantId: tenant.id } }),
      prisma.user.findFirst({ where: { tenantId: tenant.id } }),
    ]);

    if (!branch) {
      return NextResponse.json(
        { success: false, error: { message: 'لا يوجد فرع مهيأ لهذا المتجر.' } },
        { status: 400 }
      );
    }

    const subTotal = items.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
      0
    );
    const total = Math.max(0, subTotal - Number(discount || 0) + Number(shippingFee || 0));

    const createdOrder = await prisma.$transaction(async (tx) => {
      let customer = await tx.customer.findFirst({
        where: { tenantId: tenant.id, phone: customerPhone.trim() },
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            tenantId: tenant.id,
            name: customerName.trim(),
            phone: customerPhone.trim(),
            address: `${city || ''} - ${address || ''}`.trim(),
          },
        });
      }

      const validItems = [];
      for (const item of items) {
        if (item.variantId) {
          const variantExists = await tx.productVariant.findUnique({
            where: { id: item.variantId },
          });
          if (variantExists) {
            const qty = Number(item.qty || 1);
            const unitPrice = Number(item.price || 0);
            validItems.push({
              productVariantId: variantExists.id,
              quantity: qty,
              unitPrice,
              totalPrice: unitPrice * qty,
            });
          }
        }
      }

      const invoiceNumber = `ORD-${Date.now().toString().slice(-6)}`;
      const order = await tx.order.create({
        data: {
          invoiceNumber,
          tenantId: tenant.id,
          branchId: branch.id,
          customerId: customer.id,
          cashierId: ownerUser?.id || tenant.ownerId || 'online-storefront',
          subTotal,
          discount: Number(discount || 0),
          tax: 0,
          total,
          paymentMethod,
          paidAmount: paymentMethod === 'CASH' ? 0 : total,
          changeAmount: 0,
          status: 'HELD',
          ...(validItems.length > 0 ? { items: { create: validItems } } : {}),
        },
      });

      if (paymentMethod !== 'CASH') {
        await tx.payment.create({
          data: {
            orderId: order.id,
            amount: total,
            method: paymentMethod,
          },
        });
      }

      await tx.notification.create({
        data: {
          tenantId: tenant.id,
          title: `طلب جديد #${invoiceNumber}`,
          message: `طلب بقيمة ${total.toLocaleString('en-US')} ج.م من ${customerName.trim()}`,
          type: 'SALE_COMPLETE',
          channel: 'IN_APP',
        },
      });

      return order;
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          orderNumber: createdOrder.invoiceNumber,
          totalAmount: Number(createdOrder.total),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Public store order POST error:', err);
    return NextResponse.json(
      { success: false, error: { message: err.message } },
      { status: 500 }
    );
  }
}
