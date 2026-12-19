/**
 * WhatsApp Cloud API Integration Module
 */
export async function sendWhatsAppMessage(recipientPhone, textMessage) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!recipientPhone) return false;

  // Format Egyptian / International phone numbers (e.g. 010... -> 2010...)
  let formattedPhone = recipientPhone.replace(/\D/g, '');
  if (formattedPhone.startsWith('01')) {
    formattedPhone = `2${formattedPhone}`;
  }

  if (!token || !phoneNumberId) {
    console.log(`[WHATSAPP SIMULATION] Message to +${formattedPhone}:\n${textMessage}`);
    return { success: true, simulated: true };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v18.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: formattedPhone,
        type: 'text',
        text: { body: textMessage },
      }),
    });

    const data = await res.json();
    return { success: res.ok, data };
  } catch (err) {
    console.error('WhatsApp API Error:', err);
    return { success: false, error: err.message };
  }
}
