import { NextResponse } from 'next/server';
import { getAuthenticatedUser, checkPermission, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { checkTenantLimit } from '@/lib/limits';
import { z } from 'zod';

const employeeInviteSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  roleId: z.string().uuid(),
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

    if (!checkPermission(user, 'READ', 'employees')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You do not have permission to view employees.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    const employees = await prisma.user.findMany({
      where: {
        tenantId,
      },
      include: {
        role: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const safeEmployees = employees.map(emp => ({
      id: emp.id,
      email: emp.email,
      name: emp.name,
      role: emp.role,
      status: emp.passwordHash === 'invited' ? 'INVITED' : 'ACTIVE',
      createdAt: emp.createdAt,
    }));

    return NextResponse.json({ success: true, data: safeEmployees });
  } catch (err) {
    console.error('Employees GET error:', err);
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

    if (!checkPermission(user, 'CREATE', 'employees')) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You do not have permission to add employees.' } },
        { status: 403 }
      );
    }

    const tenantId = getTenantId(user);

    // SERVER-SIDE SUBSCRIPTION LIMIT ENFORCEMENT
    const limitCheck = await checkTenantLimit(tenantId, 'users');
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'PLAN_LIMIT_REACHED',
            message: `لقد وصلت للحد الأقصى المسموح به للموظفين في باقتك الحالية (${limitCheck.limit} موظف). يرجى ترقية الباقة لإنشاء حسابات جديدة.`,
          },
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = employeeInviteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { email, name, roleId } = validation.data;

    // Verify role exists and belongs to this tenant or is a global role
    const role = await prisma.role.findFirst({
      where: {
        id: roleId,
        OR: [
          { tenantId },
          { tenantId: null },
        ],
      },
    });

    if (!role) {
      return NextResponse.json(
        { success: false, error: { code: 'ROLE_NOT_FOUND', message: 'Selected role was not found.' } },
        { status: 404 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: { code: 'USER_EXISTS', message: 'A user with this email address already exists.' } },
        { status: 400 }
      );
    }

    const newEmployee = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: 'invited',
        tenantId,
        roleId,
      },
      include: {
        role: true,
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: user.id,
        action: 'EMPLOYEE_INVITE',
        resource: 'User',
        resourceId: newEmployee.id,
        metadata: { inviteeEmail: email, inviteeRole: role.name },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: newEmployee.id,
          email: newEmployee.email,
          name: newEmployee.name,
          role: newEmployee.role,
          status: 'INVITED',
          createdAt: newEmployee.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Employees POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
