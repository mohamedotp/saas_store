import { PrismaClient } from '@prisma/client';

// Override Direct URL to use Pooler URL for port compatibility
process.env.DIRECT_URL = process.env.DATABASE_URL;

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function main() {
  console.log('Running v2.0 Enterprise DB migration over Pooler...');

  const sqls = [
    `ALTER TABLE "ProductVariant" ADD COLUMN IF NOT EXISTS "pattern" TEXT;`,
    `ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "loyaltyPoints" INTEGER NOT NULL DEFAULT 0;`,
    `ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "storeCredit" DECIMAL(10,2) NOT NULL DEFAULT 0;`,
    `ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "returnedQuantity" DECIMAL(10,3) NOT NULL DEFAULT 0;`,

    `CREATE TABLE IF NOT EXISTS "InventoryTransfer" (
        "id" TEXT NOT NULL,
        "tenantId" TEXT NOT NULL,
        "sourceBranchId" TEXT NOT NULL,
        "targetBranchId" TEXT NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'REQUESTED',
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "InventoryTransfer_pkey" PRIMARY KEY ("id")
    );`,

    `CREATE TABLE IF NOT EXISTS "TransferItem" (
        "id" TEXT NOT NULL,
        "transferId" TEXT NOT NULL,
        "productVariantId" TEXT NOT NULL,
        "quantity" DECIMAL(10,3) NOT NULL,
        CONSTRAINT "TransferItem_pkey" PRIMARY KEY ("id")
    );`,

    `CREATE TABLE IF NOT EXISTS "PurchaseReturn" (
        "id" TEXT NOT NULL,
        "purchaseId" TEXT NOT NULL,
        "tenantId" TEXT NOT NULL,
        "supplierId" TEXT NOT NULL,
        "totalAmount" DECIMAL(10,2) NOT NULL,
        "reason" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "PurchaseReturn_pkey" PRIMARY KEY ("id")
    );`,

    `CREATE TABLE IF NOT EXISTS "PurchaseReturnItem" (
        "id" TEXT NOT NULL,
        "purchaseReturnId" TEXT NOT NULL,
        "productVariantId" TEXT NOT NULL,
        "quantity" DECIMAL(10,3) NOT NULL,
        "costPrice" DECIMAL(10,2) NOT NULL,
        "totalPrice" DECIMAL(10,2) NOT NULL,
        CONSTRAINT "PurchaseReturnItem_pkey" PRIMARY KEY ("id")
    );`,

    `CREATE TABLE IF NOT EXISTS "Promotion" (
        "id" TEXT NOT NULL,
        "tenantId" TEXT NOT NULL,
        "code" TEXT,
        "name" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "value" DECIMAL(10,2) NOT NULL,
        "minOrderAmount" DECIMAL(10,2),
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "startDate" TIMESTAMP(3),
        "endDate" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Promotion_pkey" PRIMARY KEY ("id")
    );`,

    `CREATE TABLE IF NOT EXISTS "Notification" (
        "id" TEXT NOT NULL,
        "tenantId" TEXT NOT NULL,
        "userId" TEXT,
        "title" TEXT NOT NULL,
        "message" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "channel" TEXT NOT NULL DEFAULT 'IN_APP',
        "isRead" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
    );`,

    `CREATE TABLE IF NOT EXISTS "WhatsAppConversation" (
        "id" TEXT NOT NULL,
        "tenantId" TEXT NOT NULL,
        "customerPhone" TEXT NOT NULL,
        "customerName" TEXT,
        "status" TEXT NOT NULL DEFAULT 'OPEN',
        "assignedUserId" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "WhatsAppConversation_pkey" PRIMARY KEY ("id")
    );`,

    `CREATE TABLE IF NOT EXISTS "WhatsAppMessage" (
        "id" TEXT NOT NULL,
        "conversationId" TEXT NOT NULL,
        "sender" TEXT NOT NULL,
        "body" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "WhatsAppMessage_pkey" PRIMARY KEY ("id")
    );`
  ];

  for (const sql of sqls) {
    try {
      await prisma.$executeRawUnsafe(sql);
      console.log('Successfully executed DDL statement.');
    } catch (e) {
      console.error('SQL Execution Error:', e.message);
    }
  }

  console.log('v2.0 Database Migration Done!');
}

main()
  .catch((e) => {
    console.error('Migration error:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
