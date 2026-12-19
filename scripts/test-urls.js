import { PrismaClient } from '@prisma/client';

async function main() {
  const urls = [
    // 1. Transaction Pooler (Supavisor) on port 6543
    'postgresql://postgres.rpgsseztyusirdwqkoiu:01551361330Mm%23@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true',
    // 2. Session Pooler (Supavisor) on port 5432
    'postgresql://postgres.rpgsseztyusirdwqkoiu:01551361330Mm%23@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?pgbouncer=true',
    // 3. Direct host with port 6543 (routed to PgBouncer if old style, or Supavisor using postgres username if configured?)
    'postgresql://postgres:01551361330Mm%23@db.rpgsseztyusirdwqkoiu.supabase.co:6543/postgres',
    // 4. Session Pooler with direct host?
    'postgresql://postgres.rpgsseztyusirdwqkoiu:01551361330Mm%23@db.rpgsseztyusirdwqkoiu.supabase.co:5432/postgres',
  ];

  for (let i = 0; i < urls.length; i++) {
    console.log(`\n--- Test ${i + 1} URL: ${urls[i]} ---`);
    const prisma = new PrismaClient({
      datasources: {
        db: { url: urls[i] }
      }
    });

    try {
      const start = Date.now();
      const res = await prisma.$queryRawUnsafe('SELECT NOW()');
      console.log(`Success in ${Date.now() - start}ms! Result:`, res);
    } catch (e) {
      console.error(`Failed:`, e.message || e);
    } finally {
      await prisma.$disconnect();
    }
  }
}

main();
