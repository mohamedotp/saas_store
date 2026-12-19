import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import { sendWhatsAppMessage } from '@/lib/whatsapp';
import { z } from 'zod';

const sendSchema = z.object({
  phone: z.string().min(8),
  message: z.string().min(1),
});

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = sendSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { phone, message } = validation.data;
    const result = await sendWhatsAppMessage(phone, message);

    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error('WhatsApp send POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
