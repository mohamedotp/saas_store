import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function main() {
  console.log('Testing connection with Prisma...');
  try {
    const res = await prisma.$queryRaw`SELECT NOW()`;
    console.log('Successfully connected via Prisma! Time:', res);
  } catch (e) {
    console.error('Prisma connection test failed:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
