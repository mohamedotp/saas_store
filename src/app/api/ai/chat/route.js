import { NextResponse } from 'next/server';
import { getAuthenticatedUser, getTenantId } from '@/lib/auth-utils';
import prisma from '@/lib/db';
import { z } from 'zod';

const chatSchema = z.object({
  prompt: z.string().min(1),
});

// AI Deterministic Tool Definitions
const tools = {
  async getTopSellingProducts(tenantId) {
    const orders = await prisma.order.findMany({
      where: { tenantId, status: 'COMPLETED' },
      include: {
        items: {
          include: {
            productVariant: {
              include: { product: true },
            },
          },
        },
      },
    });

    const map = {};
    orders.forEach((o) => {
      o.items.forEach((item) => {
        const name = `${item.productVariant.product.name} [${item.productVariant.color || ''} ${item.productVariant.size || ''}]`;
        const qty = parseFloat(item.quantity);
        if (!map[name]) map[name] = 0;
        map[name] += qty;
      });
    });

    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (sorted.length === 0) return 'لا توجد مبيعات مسجلة حتى الآن.';
    return `المنتجات الأكثر مبيعاً:\n${sorted.map(([name, qty], i) => `${i + 1}. ${name}: ${qty} قطعة`).join('\n')}`;
  },

  async searchInventory(tenantId, keyword) {
    const items = await prisma.inventory.findMany({
      where: {
        branch: { tenantId },
        productVariant: {
          OR: [
            { sku: { contains: keyword, mode: 'insensitive' } },
            { color: { contains: keyword, mode: 'insensitive' } },
            { size: { contains: keyword, mode: 'insensitive' } },
            { product: { name: { contains: keyword, mode: 'insensitive' } } },
          ],
        },
      },
      include: {
        productVariant: {
          include: { product: true },
        },
      },
    });

    if (items.length === 0) return `لم يتم العثور على منتجات تطابق "${keyword}" بالمخزن.`;

    return `نتائج البحث في المخزن لـ "${keyword}":\n${items
      .slice(0, 5)
      .map(
        (i) =>
          `- ${i.productVariant.product.name} (${i.productVariant.color || ''} ${i.productVariant.size || ''} - SKU: ${i.productVariant.sku}): المتبقي ${parseFloat(i.quantity)} ${i.productVariant.product.unit}`
      )
      .join('\n')}`;
  },

  async getCashFlowSummary(tenantId) {
    const cashOrders = await prisma.order.findMany({
      where: { tenantId, paymentMethod: 'CASH', status: 'COMPLETED' },
    });
    const cashSales = cashOrders.reduce((acc, o) => acc + parseFloat(o.total || 0), 0);

    const expenses = await prisma.expense.findMany({ where: { tenantId } });
    const totalExpenses = expenses.reduce((acc, e) => acc + parseFloat(e.amount || 0), 0);

    return `ملخص حركة النقدية والحسابات:\n- إجمالي المبيعات الكاش: ${cashSales.toLocaleString('ar-EG')} ج.م\n- إجمالي المصروفات: ${totalExpenses.toLocaleString('ar-EG')} ج.م\n- الصافي النقدي التشغيلي: ${(cashSales - totalExpenses).toLocaleString('ar-EG')} ج.م`;
  },
};

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      );
    }

    const tenantId = getTenantId(user);
    const body = await request.json();
    const validation = chatSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: validation.error.message } },
        { status: 400 }
      );
    }

    const { prompt } = validation.data;
    const lower = prompt.toLowerCase();

    let reply = '';

    // Deterministic Intent Dispatcher & Tool Calling
    if (lower.includes('أكثر') || lower.includes('اعلى') || lower.includes('مبيعا')) {
      reply = await tools.getTopSellingProducts(tenantId);
    } else if (lower.includes('كام') || lower.includes('عندك') || lower.includes('بحث') || lower.includes('مقاس')) {
      // Extract search keyword or default search
      const keyword = prompt.replace(/(عندك|كام|قطعة|مقاس|لون|في المخزن|متاح)/g, '').trim() || 'قطن';
      reply = await tools.searchInventory(tenantId, keyword);
    } else if (lower.includes('سيولة') || lower.includes('أرباح') || lower.includes('نقدية') || lower.includes('حسابات')) {
      reply = await tools.getCashFlowSummary(tenantId);
    } else {
      reply = await tools.getCashFlowSummary(tenantId);
    }

    return NextResponse.json({
      success: true,
      data: { reply },
    });
  } catch (err) {
    console.error('AI Tool Calling POST error:', err);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
