import prisma from '@/lib/db';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

/**
 * Event-Driven Architecture Bus
 */
export async function emitEvent(eventName, payload) {
  try {
    const { tenantId, userId, title, message, phone } = payload;

    // 1. Create In-App Notification
    if (tenantId && title && message) {
      await prisma.notification.create({
        data: {
          tenantId,
          userId: userId || undefined,
          title,
          message,
          type: eventName,
          channel: 'IN_APP',
        },
      });
    }

    // 2. Dispatch WhatsApp Notification if phone provided
    if (phone && message) {
      await sendWhatsAppMessage(phone, message);
    }

    return true;
  } catch (err) {
    console.error(`Event Bus Error [${eventName}]:`, err);
    return false;
  }
}
