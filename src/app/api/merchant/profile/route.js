import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth-utils';
import prisma from '@/lib/db';

export async function PATCH(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(body.name ? { name: String(body.name).trim() } : {}),
        ...(body.email ? { email: String(body.email).trim().toLowerCase() } : {}),
      },
      select: { id: true, name: true, email: true },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('Merchant profile PATCH error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
