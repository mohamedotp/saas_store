import { PrismaClient } from '@prisma/client';

const poolerUrl = process.env.DATABASE_URL;

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: poolerUrl,
    },
  },
});

async function main() {
  console.log('Seeding Sole Super Admin Account over Pooler...');

  // 1. Ensure SUPER_ADMIN Role exists
  let adminRole = await prisma.role.findFirst({
    where: { name: 'SUPER_ADMIN' },
  });

  if (!adminRole) {
    adminRole = await prisma.role.create({
      data: {
        name: 'SUPER_ADMIN',
        tenantId: null,
      },
    });
    console.log('Created SUPER_ADMIN role.');
  }

  // 2. Import bcryptjs dynamically
  const bcrypt = await import('bcryptjs');
  const passwordHash = await bcrypt.default.hash('01551361330Mm', 10);
  const email = 'mohamed_otp@admin.com';

  // 3. Upsert Super Admin User
  const adminUser = await prisma.user.upsert({
    where: { email },
    update: {
      name: 'mohamed_otp',
      passwordHash,
      roleId: adminRole.id,
      tenantId: null,
    },
    create: {
      email,
      name: 'mohamed_otp',
      passwordHash,
      roleId: adminRole.id,
      tenantId: null,
    },
  });

  console.log('Sole Super Admin Account Created/Updated Successfully:');
  console.log(`- Username: mohamed_otp`);
  console.log(`- Email: ${adminUser.email}`);
  console.log(`- Role: ${adminRole.name}`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
