import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { supabaseClient } from '@/lib/safe-db';

export async function PATCH(request) {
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
      return NextResponse.json(
        { success: false, error: { code: 'NO_TENANT', message: 'No store found for user' } },
        { status: 400 }
      );
    }

    const body = await request.json();
    const updateData = {};

    if (body.name !== undefined) updateData.name = String(body.name).trim();
    if (body.status !== undefined) {
      updateData.status = body.status === 'active' ? 'ACTIVE' : 'SUSPENDED';
    }
    if (body.description !== undefined) updateData.description = String(body.description);
    if (body.subdomain !== undefined) {
      updateData.subdomain = String(body.subdomain)
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '');
    }
    if (body.phone !== undefined) updateData.phone = String(body.phone);
    if (body.whatsapp !== undefined) updateData.whatsapp = String(body.whatsapp);
    if (body.email !== undefined) updateData.email = String(body.email);
    if (body.address !== undefined) updateData.address = String(body.address);
    if (body.logoText !== undefined) updateData.logoText = String(body.logoText);
    if (body.logoColor !== undefined) updateData.logoColor = String(body.logoColor);
    if (body.shippingZones !== undefined) updateData.shippingZones = body.shippingZones;
    if (body.storeSchema !== undefined) updateData.storeSchema = body.storeSchema;

    try {
      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: updateData,
      });
      return NextResponse.json({ success: true, data: updated });
    } catch {
      // Fallback to Supabase REST if in-memory Prisma Client hasn't regenerated while dev server runs
      const { data: sbUpdated, error: sbError } = await supabaseClient
        .from('Tenant')
        .update(updateData)
        .eq('id', tenantId)
        .select()
        .single();

      if (sbError) throw sbError;
      return NextResponse.json({ success: true, data: sbUpdated });
    }
  } catch (err) {
    console.error('Merchant store PATCH error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
