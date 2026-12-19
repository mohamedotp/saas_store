import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import bcrypt from 'bcryptjs';
import { normalizePlanKey } from '@/lib/plans';

/**
 * Provisions a real User, Tenant (Store), Branch, Role, and Subscription in the database
 * for a newly registered or logged-in merchant, and sets the `user_session` cookie.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      password = 'MerchantPassword123!',
      storeName,
      storeType = 'CLOTHING',
      plan = 'FREE',
    } = body;

    const normalizedEmail = String(email || '')
      .trim()
      .toLowerCase();
    const displayName = String(name || normalizedEmail.split('@')[0] || 'تاجر جديد').trim();
    const finalEmail =
      normalizedEmail || `${displayName.replace(/\s+/g, '_').toLowerCase()}@merchant.rawaj.eg`;
    const finalStoreName = String(storeName || `متجر ${displayName}`).trim();
    const planKey = normalizePlanKey(plan);

    let dbUser = await prisma.user.findUnique({
      where: { email: finalEmail },
      include: { tenant: true, role: true },
    });

    if (!dbUser) {
      const passwordHash = await bcrypt.hash(password, 10);

      const created = await prisma.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: {
            name: finalStoreName,
            type: storeType === 'HOME_FURNISHING' ? 'HOME_FURNISHING' : 'CLOTHING',
            status: 'ACTIVE',
          },
        });

        await tx.branch.create({
          data: {
            name: 'الفرع الرئيسي',
            tenantId: tenant.id,
          },
        });

        const manageAllPerm = await tx.permission.create({
          data: { action: 'MANAGE', resource: 'all' },
        });

        const ownerRole = await tx.role.create({
          data: {
            name: 'OWNER',
            tenantId: tenant.id,
            permissions: { connect: [{ id: manageAllPerm.id }] },
          },
        });

        const user = await tx.user.create({
          data: {
            email: finalEmail,
            name: displayName,
            passwordHash,
            tenantId: tenant.id,
            roleId: ownerRole.id,
          },
          include: { tenant: true, role: true },
        });

        await tx.tenant.update({
          where: { id: tenant.id },
          data: { ownerId: user.id },
        });

        await tx.subscription.create({
          data: {
            tenantId: tenant.id,
            plan: planKey,
            status: 'ACTIVE',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        });

        return user;
      });

      dbUser = created;
    }

    const sessionPayload = {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      tenantId: dbUser.tenantId,
      roleName: dbUser.role?.name || 'OWNER',
    };

    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          tenantId: dbUser.tenantId,
          tenant: dbUser.tenant,
          role: dbUser.role,
        },
      },
    });

    response.cookies.set('user_session', JSON.stringify(sessionPayload), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error('Merchant provision error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
