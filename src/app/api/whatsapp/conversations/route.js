import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';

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

    let conversations = await prisma.whatsAppConversation.findMany({
      where: { tenantId },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        assignedUser: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (conversations.length === 0) {
      // Create initial welcome sample conversation
      const conv = await prisma.whatsAppConversation.create({
        data: {
          tenantId,
          customerPhone: '201012345678',
          customerName: 'عميل التجربة (Sample Customer)',
          messages: {
            create: [
              {
                sender: 'CUSTOMER',
                body: 'السلام عليكم، هل مقاس XL متوفر في القميص البولو الأسود؟',
              },
            ],
          },
        },
        include: {
          messages: true,
        },
      });
      conversations = [conv];
    }

    return NextResponse.json({ success: true, data: conversations });
  } catch (err) {
    console.error('WhatsApp Conversations GET error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
