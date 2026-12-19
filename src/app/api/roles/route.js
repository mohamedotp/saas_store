import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const createRoleSchema = z.object({
  name: z.string().min(2).max(50),
  permissions: z.array(
    z.object({
      action: z.enum(['CREATE', 'READ', 'UPDATE', 'DELETE', 'MANAGE']),
      resource: z.string().min(2).max(50),
    })
  ).min(1),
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

    if (!checkPermission(user, 'READ', 'roles')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You do not have permission to view roles.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    // Fetch all roles for the tenant (including global roles with tenantId = null)
    const roles = await prisma.role.findMany({
      where: {
        OR: [
          { tenantId },
          { tenantId: null },
        ],
      },
      include: {
        permissions: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json({ success: true, data: roles });
  } catch (err) {
    console.error('Roles GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'roles')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You do not have permission to create custom roles.' } },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = createRoleSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { name, permissions } = validation.data;
    const tenantId = getTenantId(user);

    // Check if role name already exists for this tenant
    const existingRole = await prisma.role.findFirst({
      where: {
        name,
        tenantId,
      },
    });

    if (existingRole) {
      return NextResponse.json(
        { success: false, error: { code: 'ROLE_EXISTS', message: 'A custom role with this name already exists.' } },
        { status: 400 }
      );
    }

    // Process and upsert permission records, then link them to the new custom role
    const createdRole = await prisma.$transaction(async (tx) => {
      // Find or create permission records
      const permissionIds = [];
      for (const perm of permissions) {
        // Find existing permission or create it
        let dbPerm = await tx.permission.findFirst({
          where: {
            action: perm.action,
            resource: perm.resource,
          },
        });

        if (!dbPerm) {
          dbPerm = await tx.permission.create({
            data: {
              action: perm.action,
              resource: perm.resource,
            },
          });
        }

        permissionIds.push({ id: dbPerm.id });
      }

      // Create Custom Role
      const role = await tx.role.create({
        data: {
          name,
          tenantId,
          permissions: {
            connect: permissionIds,
          },
        },
        include: {
          permissions: true,
        },
      });

      return role;
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'ROLE_CREATE',
        resource: 'Role',
        resourceId: createdRole.id,
        metadata: { roleName: name, permissionsCount: permissions.length },
      },
    });

    return NextResponse.json({ success: true, data: createdRole }, { status: 201 });
  } catch (err) {
    console.error('Roles POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
