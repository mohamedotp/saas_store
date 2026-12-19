import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { findUserByIdentifier, supabaseClient } from '@/lib/safe-db';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import crypto from 'crypto';

const createTenantSchema = z.object({
  tenantName: z.string().min(2),
  type: z.enum(['CLOTHING', 'HOME_FURNISHING']),
  plan: z.enum(['BASIC', 'PRO', 'ENTERPRISE']).default('PRO'),
  ownerName: z.string().min(2),
  ownerEmail: z.string().min(3),
  ownerPassword: z.string().min(6),
});

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    let tenants = [];
    try {
      tenants = await prisma.tenant.findMany({
        include: {
          users: true,
          branches: true,
          subscription: true,
          _count: {
            select: {
              products: true,
              orders: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (dbErr) {
      console.warn('Prisma DB Port 5432 blocked, falling back to Supabase REST:', dbErr.message);
      const { data: restTenants } = await supabaseClient
        .from('Tenant')
        .select(`
          *,
          users:User(*),
          branches:Branch(*),
          subscription:Subscription(*)
        `)
        .order('createdAt', { ascending: false });
        
      if (restTenants) {
        tenants = restTenants.map(t => ({
          ...t,
          subscription: Array.isArray(t.subscription) ? t.subscription[0] : t.subscription,
          users: t.users || [],
          branches: t.branches || [],
          _count: {
            products: 0,
            orders: 0
          }
        }));
      }
    }

    const planPriceMap = {
      BASIC: 19,
      PRO: 49,
      ENTERPRISE: 99,
    };

    let mrr = 0;
    let activeTenantsCount = 0;
    let suspendedCount = 0;

    const formattedTenants = tenants.map((t) => {
      const planName = t.subscription?.plan || 'PRO';
      const isSubActive = t.subscription?.status === 'ACTIVE' && t.status === 'ACTIVE';

      if (isSubActive) {
        mrr += planPriceMap[planName] || 49;
        activeTenantsCount++;
      } else {
        suspendedCount++;
      }

      return {
        id: t.id,
        name: t.name,
        type: t.type,
        status: t.status,
        createdAt: t.createdAt,
        usersCount: t.users?.length || 0,
        branchesCount: t.branches?.length || 0,
        productsCount: t._count?.products || 0,
        ordersCount: t._count?.orders || 0,
        activePlan: planName,
      };
    });

    const arr = mrr * 12;
    const churnRate = tenants.length > 0 ? Math.round((suspendedCount / tenants.length) * 100) : 0;

    return NextResponse.json({
      success: true,
      data: {
        tenants: formattedTenants,
        metrics: {
          totalTenants: tenants.length,
          activeTenants: activeTenantsCount,
          suspendedTenants: suspendedCount,
          mrr,
          arr,
          churnRate,
        },
      },
    });
  } catch (err) {
    console.error('Super Admin Tenants GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role?.name !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'عذراً، هذه العملية مقتصرة حصرياً على مدير المنصة (Super Admin).' } },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = createTenantSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { tenantName, type, plan, ownerName, ownerEmail, ownerPassword } = validation.data;

    // Check if owner email already exists using safe helper
    const existingUser = await findUserByIdentifier(ownerEmail);
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: { code: 'USER_EXISTS', message: 'يوجد حساب آخر مستخدم بنفس اسم الحساب/البريد الإلكتروني.' } },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(ownerPassword, 10);
    let result;

    try {
      result = await prisma.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: {
            name: tenantName,
            type,
            status: 'ACTIVE',
          },
        });

        const ownerRole = await tx.role.create({
          data: {
            name: 'OWNER',
            tenantId: tenant.id,
          },
        });

        const allPermissions = await tx.permission.findMany();
        if (allPermissions.length > 0) {
          await tx.role.update({
            where: { id: ownerRole.id },
            data: {
              permissions: {
                connect: allPermissions.map((p) => ({ id: p.id })),
              },
            },
          });
        }

        const ownerUser = await tx.user.create({
          data: {
            email: ownerEmail.toLowerCase(),
            name: ownerName,
            passwordHash,
            tenantId: tenant.id,
            roleId: ownerRole.id,
          },
        });

        await tx.tenant.update({
          where: { id: tenant.id },
          data: { ownerId: ownerUser.id },
        });

        await tx.branch.create({
          data: {
            name: 'الفرع الرئيسي',
            tenantId: tenant.id,
          },
        });

        await tx.subscription.create({
          data: {
            tenantId: tenant.id,
            plan,
            status: 'ACTIVE',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        });

        return { tenant, ownerUser };
      });
    } catch (prismaErr) {
      console.warn('Prisma transaction failed, using Supabase REST fallback:', prismaErr.message);

      // Fallback via Supabase REST (Port 443) with generated UUIDs and dates
      const tenantId = crypto.randomUUID();
      const roleId = crypto.randomUUID();
      const userId = crypto.randomUUID();
      const branchId = crypto.randomUUID();
      const subscriptionId = crypto.randomUUID();
      
      const now = new Date().toISOString();

      // 1. Create Tenant
      const { data: tenantData, error: tenantErr } = await supabaseClient
        .from('Tenant')
        .insert([{ 
          id: tenantId, 
          name: tenantName, 
          type, 
          status: 'ACTIVE',
          createdAt: now,
          updatedAt: now
        }])
        .select()
        .single();

      if (tenantErr || !tenantData) {
        throw new Error(tenantErr?.message || 'تعذر إنشاء المتجر عبر البوابة');
      }

      // 2. Create Owner Role
      const { data: roleData } = await supabaseClient
        .from('Role')
        .insert([{ 
          id: roleId, 
          name: 'OWNER', 
          tenantId
        }])
        .select()
        .single();

      // 3. Create Owner User
      const { data: userData } = await supabaseClient
        .from('User')
        .insert([{
          id: userId,
          email: ownerEmail.toLowerCase(),
          name: ownerName,
          passwordHash,
          tenantId,
          roleId: roleData?.id || roleId,
          createdAt: now,
          updatedAt: now
        }])
        .select()
        .single();

      // Set ownerId on Tenant
      if (userData) {
        await supabaseClient
          .from('Tenant')
          .update({ ownerId: userId, updatedAt: now })
          .eq('id', tenantId);
      }

      // 4. Create Main Branch
      await supabaseClient
        .from('Branch')
        .insert([{ 
          id: branchId, 
          name: 'الفرع الرئيسي', 
          tenantId,
          createdAt: now,
          updatedAt: now
        }]);

      // 5. Create Subscription
      await supabaseClient
        .from('Subscription')
        .insert([{
          id: subscriptionId,
          tenantId,
          plan,
          status: 'ACTIVE',
          currentPeriodStart: now,
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: now,
          updatedAt: now
        }]);

      result = { tenant: tenantData, ownerUser: userData };
    }

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (err) {
    console.error('Super Admin Tenant POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
