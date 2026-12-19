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
    const { mode = 'login', name, phone, email } = body;

    if (!phone?.trim()) {
      return NextResponse.json(
        { success: false, error: { message: 'يرجى إدخال رقم الهاتف.' } },
        { status: 400 }
      );
    }

    const { data: sbTenants } = await supabaseClient
      .from('Tenant')
      .select('id, name, subdomain, createdAt')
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

    const cleanPhone = phone.replace(/[\s-]/g, '').trim();
    let customer = await prisma.customer.findFirst({
      where: {
        tenantId: tenant.id,
        OR: [{ phone: cleanPhone }, { phone: phone.trim() }],
      },
    });

    // Fallback: if customer ordered under another tenant slug alias, find by phone directly
    if (!customer && mode === 'login') {
      customer = await prisma.customer.findFirst({
        where: {
          OR: [{ phone: cleanPhone }, { phone: phone.trim() }],
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (mode === 'register') {
      if (!name?.trim()) {
        return NextResponse.json(
          { success: false, error: { message: 'يرجى إدخال الاسم الكامل لإنشاء الحساب.' } },
          { status: 400 }
        );
      }
      if (!customer) {
        customer = await prisma.customer.create({
          data: {
            tenantId: tenant.id,
            name: name.trim(),
            phone: cleanPhone,
            email: email?.trim() || null,
          },
        });
      }
    } else if (!customer) {
      return NextResponse.json(
        {
          success: false,
          error: { message: 'لم نجد حساباً بهذا الرقم في هذا المتجر. يمكنك إنشاء حساب جديد.' },
        },
        { status: 404 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { customerId: customer.id },
      include: {
        items: { include: { productVariant: { include: { product: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: {
        customer: {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
        },
        orders: orders.map((o) => ({
          id: o.id,
          orderNumber: o.invoiceNumber,
          date: o.createdAt.toISOString().slice(0, 10),
          status: o.status,
          total: Number(o.total || 0),
          paymentMethod: o.paymentMethod,
          items: o.items.map((it) => ({
            name: it.productVariant?.product?.name || 'منتج',
            qty: Number(it.quantity || 1),
            price: Number(it.unitPrice || 0),
          })),
        })),
      },
    });
  } catch (err) {
    console.error('Customer auth error:', err);
    return NextResponse.json(
      { success: false, error: { message: err.message } },
      { status: 500 }
    );
  }
}
