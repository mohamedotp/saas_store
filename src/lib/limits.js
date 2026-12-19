import prisma from '@/lib/db';

const PLAN_LIMITS = {
  BASIC: {
    branches: 1,
    users: 5,
    products: 500,
  },
  PRO: {
    branches: 3,
    users: 20,
    products: 5000,
  },
  ENTERPRISE: {
    branches: 9999,
    users: 9999,
    products: 999999,
  },
};

export async function checkTenantLimit(tenantId, resourceType) {
  try {
    const subscription = await prisma.subscription.findFirst({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    const planName = subscription?.plan || 'PRO';
    const planLimits = PLAN_LIMITS[planName] || PLAN_LIMITS.PRO;
    const maxLimit = planLimits[resourceType] || 9999;

    let currentCount = 0;
    if (resourceType === 'branches') {
      currentCount = await prisma.branch.count({ where: { tenantId } });
    } else if (resourceType === 'users') {
      currentCount = await prisma.user.count({ where: { tenantId } });
    } else if (resourceType === 'products') {
      currentCount = await prisma.product.count({ where: { tenantId, isArchived: false } });
    }

    const percentage = Math.round((currentCount / maxLimit) * 100);
    const allowed = currentCount < maxLimit;
    const warning = percentage >= 80 && percentage < 100;

    return {
      allowed,
      currentCount,
      limit: maxLimit,
      percentage,
      warning,
      planName,
    };
  } catch (err) {
    console.error('Check Tenant Limit error:', err);
    return { allowed: true, currentCount: 0, limit: 9999, percentage: 0, warning: false, planName: 'PRO' };
  }
}
