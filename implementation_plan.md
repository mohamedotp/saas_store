# Multi-Tenant Retail SaaS for Clothing & Home-Furnishing Stores

This document presents the architecture, schema design, and phase-by-step roadmap for building the Multi-Tenant Retail SaaS platform using **Next.js (JavaScript)** and **Supabase**.

## 1. System Architecture

The application is structured as a modular monolithic SaaS deployed with Next.js App Router (using JavaScript/JSX instead of TypeScript) and leveraging Supabase as the backend-as-a-service (BaaS) for Database, Auth, and Storage.

```mermaid
graph TD
    Client[Next.js Web App / Client Side - JS/React] -->|Supabase Auth / Session| Auth[Supabase Auth]
    Client -->|REST API / Server Actions| NextServer[Next.js Server / API Routes]
    NextServer -->|Prisma Client| DB[(Supabase Postgres Database)]
    NextServer -->|Supabase Storage client| Storage[Supabase Storage]
    NextServer -->|WhatsApp Cloud API| WA[WhatsApp API]
```

*   **Frontend**: Next.js App Router, Tailwind CSS, shadcn/ui components, Lucide Icons, React Hook Form, Zod (for validation), TanStack Query, Framer Motion for animations. Double localization support (Arabic RTL / English LTR).
*   **Backend**: Next.js API Routes (Route Handlers) using pure JavaScript.
*   **Database**: PostgreSQL hosted on Supabase, mapped via Prisma ORM.
*   **Auth**: Supabase Auth (Sign-in, Sign-up, sessions management) wrapped with a Next.js middleware for tenant checking and path protection.
*   **Storage**: Supabase Storage for product images and invoices.
*   **Integrations**: WhatsApp Cloud API for conversational AI messaging and payment integrations.

---

## 2. Folder Structure

We organize the Next.js App Router project inside a `src/` directory with modular scoping:

```
src/
├── app/                  # Next.js App Router
│   ├── (auth)/           # Authentication routes (Login, Signup, Reset Password)
│   ├── (dashboard)/      # Protected dashboard layouts and pages
│   │   ├── dashboard/    # Core analytics & KPIs
│   │   ├── products/     # Product listing, variants creation
│   │   ├── inventory/    # Stock management, movements, and alerts
│   │   ├── sales/        # POS interface & orders
│   │   ├── purchases/    # Purchase bills & supplier records
│   │   ├── customers/    # Customer profiles & activity timelines
│   │   ├── expenses/     # Expense lists & cash flow reports
│   │   ├── cash-register/# Register opening/closing sessions
│   │   ├── reports/      # Financial, branch, and inventory charts
│   │   ├── employees/    # Employee records, roles & permission controls
│   │   ├── whatsapp/     # WhatsApp chat & automation panel
│   │   ├── settings/     # Shop settings & branch creation
│   │   └── subscription/ # Billing plans & usage limits
│   ├── (super-admin)/    # Platform-wide management (/admin)
│   ├── api/              # Route Handlers for unified API structure
│   ├── layout.js         # Root layout (provides Theme, I18n Context)
│   └── page.js           # Marketing landing page
├── components/           # Shared reusable components
│   ├── ui/               # shadcn/ui primitives
│   ├── shared/           # Sidebar, Navbar, LanguageSwitcher, DashboardCard
│   ├── pos/              # Barcode scanning panel, POS Cart, Payment Modal
│   └── whatsapp/         # Chat interface components
├── db/                   # Prisma Client initializers and scripts
│   └── db.js             # Shared Prisma Client instance
├── lib/                  # Helper utilities
│   ├── supabase.js       # Client/Server Supabase client creation
│   ├── i18n/             # Dictionary mappings (ar / en)
│   ├── validation.js     # Zod validation schemas
│   └── utils.js          # Tailwind class merger & helper functions
├── prisma/               # Prisma configuration
│   └── schema.prisma     # Main Database Schema
└── middleware.js         # Next.js Session & Tenant-isolation Middleware
```

---

## 3. Database ERD & Schema Description

A fully normalized schema will be constructed on Supabase PostgreSQL. Key relationships are:

- **Tenant**: The root business entity. All business records contain a `tenantId` field and are foreign-keyed to this table.
- **User**: Represents employees and owners. Contains `tenantId` (nullable for Super Admins) and `roleId`.
- **Role & Permission**: Configures RBAC with granular access controls per resource.
- **Branch**: Multiple branches per tenant. Stores and cash registers are mapped to specific branches.
- **Product & ProductVariant**: Supports generic attributes (SKU, barcode, category, brand, cost/selling prices).
  - Clothing products utilize standard attributes (size, color, material, gender, season).
  - Home Furnishing products extend this with lengths, widths, weights, and specific sales units (piece, meter, roll, set, kg).
- **Inventory & InventoryMovement**: Tracks current stock levels *per branch* and *per product variant*. Any change in stock creates an auditable `InventoryMovement` entry.
- **Order & OrderItem**: POS sales, including payment tracking, discounts, and cashier records.
- **Return & ReturnItem**: Process partial or full sales and purchase returns, updating stocks automatically.
- **CashRegister & CashRegisterSession**: Tracks cashier shifts, expected vs. actual balances, and withdrawals.

---

## 4. Prisma Schema Plan

Since we are using JavaScript, we will write our schema in `prisma/schema.prisma`. 

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Tenant {
  id           String        @id @default(uuid())
  name         String
  type         String        // "CLOTHING" | "HOME_FURNISHING"
  status       String        @default("ACTIVE") // "ACTIVE" | "SUSPENDED"
  ownerId      String?
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
  users        User[]
  branches     Branch[]
  products     Product[]
  customers    Customer[]
  suppliers    Supplier[]
  orders       Order[]
  purchases    Purchase[]
  expenses     Expense[]
  roles        Role[]
  auditLogs    AuditLog[]
  subscription Subscription?
}

model User {
  id           String        @id @default(uuid())
  email        String        @unique
  name         String
  passwordHash String
  tenantId     String?       // Nullable for Super Admins
  tenant       Tenant?       @relation(fields: [tenantId], references: [id])
  roleId       String
  role         Role          @relation(fields: [roleId], references: [id])
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
  sessions     CashRegisterSession[]
  auditLogs    AuditLog[]
}

model Role {
  id          String       @id @default(uuid())
  name        String       // "OWNER", "MANAGER", "CASHIER", etc.
  tenantId    String?      // Null for platform roles, set for custom roles
  tenant      Tenant?      @relation(fields: [tenantId], references: [id])
  permissions Permission[]
  users       User[]
}

model Permission {
  id       String @id @default(uuid())
  action   String // "CREATE", "READ", "UPDATE", "DELETE", "MANAGE"
  resource String // "products", "sales", "inventory", "reports", etc.
  roles    Role[]
}

model Branch {
  id        String   @id @default(uuid())
  name      String
  address   String?
  phone     String?
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  registers CashRegister[]
  inventory Inventory[]
  orders    Order[]
  expenses  Expense[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Product {
  id          String           @id @default(uuid())
  name        String
  description String?
  categoryId  String?
  brandId     String?
  tenantId    String
  tenant      Tenant           @relation(fields: [tenantId], references: [id])
  category    Category?        @relation(fields: [categoryId], references: [id])
  brand       Brand?           @relation(fields: [brandId], references: [id])
  unit        String           @default("PIECE") // PIECE, METER, ROLL, KG, SET
  isArchived  Boolean          @default(false)
  variants    ProductVariant[]
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
}

model ProductVariant {
  id             String              @id @default(uuid())
  productId      String
  product        Product             @relation(fields: [productId], references: [id], onDelete: Cascade)
  sku            String              @unique
  barcode        String?
  costPrice      Decimal             @db.Decimal(10, 2)
  sellingPrice   Decimal             @db.Decimal(10, 2)
  discountPrice  Decimal?            @db.Decimal(10, 2)
  size           String?             // For clothing & home furnishing sizes
  color          String?
  material       String?
  gender         String?             // Clothing specific (MALE, FEMALE, UNISEX)
  season         String?             // Clothing specific
  length         Decimal?            @db.Decimal(10, 2) // Home furnishing dimensions
  width          Decimal?            @db.Decimal(10, 2) // Home furnishing dimensions
  weight         Decimal?            @db.Decimal(10, 2) // Home furnishing weight (kg)
  imageUrl       String?
  inventory      Inventory[]
  orderItems     OrderItem[]
  purchaseItems  PurchaseItem[]
  movements      InventoryMovement[]
}

model Category {
  id        String    @id @default(uuid())
  name      String
  tenantId  String
  products  Product[]
}

model Brand {
  id        String    @id @default(uuid())
  name      String
  tenantId  String
  products  Product[]
}

model Inventory {
  id               String         @id @default(uuid())
  branchId         String
  productVariantId String
  quantity         Decimal        @db.Decimal(10, 3) // Decimal allows meter/kg measurements
  reservedQuantity Decimal        @default(0) @db.Decimal(10, 3)
  branch           Branch         @relation(fields: [branchId], references: [id])
  productVariant   ProductVariant @relation(fields: [productVariantId], references: [id])
  
  @@unique([branchId, productVariantId])
}

model InventoryMovement {
  id               String         @id @default(uuid())
  productVariantId String
  branchId         String
  type             String         // "PURCHASE", "SALE", "ADJUSTMENT", "TRANSFER_IN", "TRANSFER_OUT", "RETURN", "DAMAGED"
  quantity         Decimal        @db.Decimal(10, 3)
  reason           String?
  createdAt        DateTime       @default(now())
  productVariant   ProductVariant @relation(fields: [productVariantId], references: [id])
}

model Customer {
  id             String    @id @default(uuid())
  name           String
  phone          String?
  email          String?
  address        String?
  notes          String?
  tenantId       String
  tenant         Tenant    @relation(fields: [tenantId], references: [id])
  orders         Order[]
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
}

model Supplier {
  id             String    @id @default(uuid())
  name           String
  phone          String?
  email          String?
  address        String?
  tenantId       String
  tenant         Tenant    @relation(fields: [tenantId], references: [id])
  purchases      Purchase[]
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
}

model Order {
  id             String         @id @default(uuid())
  invoiceNumber  String         @unique
  tenantId       String
  branchId       String
  customerId     String?
  cashierId      String
  subTotal       Decimal        @db.Decimal(10, 2)
  discount       Decimal        @default(0) @db.Decimal(10, 2)
  tax            Decimal        @default(0) @db.Decimal(10, 2)
  total          Decimal        @db.Decimal(10, 2)
  paymentMethod  String         // CASH, CARD, SPLIT
  paidAmount     Decimal        @db.Decimal(10, 2)
  changeAmount   Decimal        @db.Decimal(10, 2)
  status         String         @default("COMPLETED") // COMPLETED, HELD, CANCELLED, RETURNED
  tenant         Tenant         @relation(fields: [tenantId], references: [id])
  branch         Branch         @relation(fields: [branchId], references: [id])
  customer       Customer?      @relation(fields: [customerId], references: [id])
  items          OrderItem[]
  payments       Payment[]
  createdAt      DateTime       @default(now())
}

model OrderItem {
  id               String         @id @default(uuid())
  orderId          String
  productVariantId String
  quantity         Decimal        @db.Decimal(10, 3)
  unitPrice        Decimal        @db.Decimal(10, 2)
  totalPrice       Decimal        @db.Decimal(10, 2)
  order            Order          @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productVariant   ProductVariant @relation(fields: [productVariantId], references: [id])
}

model Payment {
  id             String    @id @default(uuid())
  orderId        String?
  purchaseId     String?
  amount         Decimal   @db.Decimal(10, 2)
  method         String    // CASH, CARD, PAYMOB, KASHIER
  status         String    @default("SUCCESS")
  createdAt      DateTime  @default(now())
  order          Order?    @relation(fields: [orderId], references: [id])
  purchase       Purchase? @relation(fields: [purchaseId], references: [id])
}

model Purchase {
  id             String         @id @default(uuid())
  billNumber     String
  tenantId       String
  supplierId     String
  subTotal       Decimal        @db.Decimal(10, 2)
  discount       Decimal        @default(0) @db.Decimal(10, 2)
  total          Decimal        @db.Decimal(10, 2)
  paidAmount     Decimal        @db.Decimal(10, 2)
  status         String         // PAID, PARTIAL, UNPAID
  tenant         Tenant         @relation(fields: [tenantId], references: [id])
  supplier       Supplier       @relation(fields: [supplierId], references: [id])
  items          PurchaseItem[]
  payments       Payment[]
  createdAt      DateTime       @default(now())
}

model PurchaseItem {
  id               String         @id @default(uuid())
  purchaseId       String
  productVariantId String
  quantity         Decimal        @db.Decimal(10, 3)
  costPrice        Decimal        @db.Decimal(10, 2)
  totalPrice       Decimal        @db.Decimal(10, 2)
  purchase         Purchase       @relation(fields: [purchaseId], references: [id], onDelete: Cascade)
  productVariant   ProductVariant @relation(fields: [productVariantId], references: [id])
}

model Expense {
  id             String    @id @default(uuid())
  category       String    // "RENT", "SALARIES", "UTILITIES", "OTHER"
  amount         Decimal   @db.Decimal(10, 2)
  branchId       String
  notes          String?
  tenantId       String
  tenant         Tenant    @relation(fields: [tenantId], references: [id])
  branch         Branch    @relation(fields: [branchId], references: [id])
  createdAt      DateTime  @default(now())
}

model CashRegister {
  id             String    @id @default(uuid())
  name           String
  branchId       String
  branch         Branch    @relation(fields: [branchId], references: [id])
  sessions       CashRegisterSession[]
}

model CashRegisterSession {
  id             String       @id @default(uuid())
  registerId     String
  userId         String
  openedAt       DateTime     @default(now())
  closedAt       DateTime?
  openingBalance Decimal      @db.Decimal(10, 2)
  closingBalance Decimal?     @db.Decimal(10, 2)
  actualBalance  Decimal?     @db.Decimal(10, 2)
  difference     Decimal?     @db.Decimal(10, 2)
  status         String       @default("OPEN") // OPEN, CLOSED
  register       CashRegister @relation(fields: [registerId], references: [id])
  user           User         @relation(fields: [userId], references: [id])
}

model Subscription {
  id             String    @id @default(uuid())
  tenantId       String    @unique
  planName       String    // "STARTER", "PROFESSIONAL", "BUSINESS", "ENTERPRISE"
  status         String    @default("ACTIVE") // ACTIVE, EXPIRED, CANCELLED
  startDate      DateTime  @default(now())
  endDate        DateTime
  tenant         Tenant    @relation(fields: [tenantId], references: [id])
}

model AuditLog {
  id             String    @id @default(uuid())
  tenantId       String
  userId         String
  action         String    // "LOGIN", "PRODUCT_CREATE", "SALE_COMPLETE", etc.
  resource       String
  resourceId     String?
  metadata       Json?
  ipAddress      String?
  timestamp      DateTime  @default(now())
  tenant         Tenant    @relation(fields: [tenantId], references: [id])
  user           User      @relation(fields: [userId], references: [id])
}
```

---

## 5. Authentication Strategy

Supabase Auth will act as our core identity provider. Since we are developing inside a Next.js (without TypeScript) structure, we will use the standard **Supabase Auth Helpers** or the `@supabase/supabase-js` SDK tailored for Route Handlers and middleware:

1. **Signup**: When a tenant owner registers, we:
   - Create a `Tenant` record.
   - Register the user via `supabase.auth.signUp()`.
   - Insert a record into the `User` database table, linking the Supabase `auth.uid()` with our custom `User` table, setting their role to `OWNER` and assigning their `tenantId`.
2. **Signin**: User authenticates with `supabase.auth.signInWithPassword()`.
3. **Session Management**: Session tokens are stored in secure cookies using Supabase's cookie handler in middleware, which automatically refreshes the token on the server side.
4. **Context**: A custom React context (`AuthContext`) provides current user details, role permissions, and tenant details on the client side.

---

## 6. Multi-Tenant Strategy

We employ a **Shared Database, Discriminator Column** multi-tenancy model:
- **Logical Isolation**: Every transaction, product, customer, or employee is mapped to a tenant via a mandatory `tenantId` field.
- **Server-Side Enforcement**: The Next.js middleware and Route Handlers decode the user's secure Supabase token to extract their `tenantId` from the session. Queries run through Prisma *must* append `where: { tenantId: userTenantId }` filter criteria automatically.
- **Row-Level Security (RLS)**: Optional but powerful. We will rely on server-side filters in API routes for queries, but we can also activate RLS at the database level so that database connections matching a specific tenant can only access that tenant's records.

---

## 7. RBAC (Role-Based Access Control) Strategy

Roles (Super Admin, Owner, Manager, Cashier, Inventory Manager, Accountant) are verified server-side:

- **Super Admin**: Checked via `isAdmin` flags or platform-level role mapping. Grants access to the `/admin/*` control room.
- **Permissions Grid**: Each role is linked to one or more database `Permission` entries (e.g. `{ action: 'CREATE', resource: 'products' }`).
- **Authorization Utility**: We create an `authorize(user, action, resource)` helper:
  ```javascript
  // Helper to verify user permissions
  export function checkPermission(user, action, resource) {
    if (user.role.name === 'OWNER') return true; // Owner has bypass access
    return user.role.permissions.some(p => p.action === action && p.resource === resource);
  }
  ```
- **API Guard**: Every Route Handler executes this check before performing any CRUD actions.

---

## 8. API Architecture

We use Next.js Route Handlers. APIs are designed with standard HTTP verbs and structured JSON responses:

*   **Structure**:
    ```javascript
    // SUCCESS
    {
      "success": true,
      "data": { ... }
    }
    // ERROR
    {
      "success": false,
      "error": {
        "code": "UNAUTHORIZED",
        "message": "You do not have access to this resource."
      }
    }
    ```
*   **API Guards**: Ensure authentication, scope the data automatically by `tenantId`, and run the Zod validator.

---

## 9. UI Architecture

- **Layout & Layout State**: Dual interface setup supporting English (LTR) and Arabic (RTL). Theme config utilizes Tailwind's variables mapping to system tokens (`app/layout.js`).
- **POS Design**: Optimized for rapid operations. Support for direct numeric inputs, keyboard hooks for holding/resuming sales (e.g. F8/F9 keys), and immediate barcode scanner input focus.
- **Components**: Reusable Tailwind elements, Lucide Icons, Shadcn modals, alerts, and TanStack Table implementation for list views.

---

## 10. Development Phases

We will adhere strictly to the 15-phase implementation plan, starting with Phase 1.

*   **Phase 1: Architecture, database schema, and authentication.**
    - Initialize Next.js project in JS.
    - Set up Supabase Client and Prisma ORM.
    - Create schemas, migrate database tables, and establish authentication.
*   **Phase 2: Multi-tenancy, users, roles, and permissions.**
*   **Phase 3: Products, categories, and clothing/home-furnishing variants.**
*   **Phase 4: Inventory tracking & auditable stock movements.**
*   **Phase 5: Purchases & suppliers.**
*   **Phase 6: POS system & sales.**
*   **Phase 7: Customers & returns (partial and full refund checks).**
*   **Phase 8: Expenses & Cash register session logs.**
*   **Phase 9: Analytics charts, dashboard statistics & metrics.**
*   **Phase 10: WhatsApp Cloud API service connection structure.**
*   **Phase 11: AI Assistant chatbot for store analytics queries.**
*   **Phase 12: Subscriptions, plans, and feature limits.**
*   **Phase 13: Platform Super Admin dashboard.**
*   **Phase 14: Automated/Manual testing and Security audits.**
*   **Phase 15: Production-ready Docker configs & logs setup.**

---

## Open Questions & User Review Required

> [!IMPORTANT]
> **Supabase Project Selection**: We see an active healthy project `clinic-link-assist-v2` (`osudvkbhqukkghewjofx`) and two inactive ones.
> Should we:
> 1. Use the existing active project `clinic-link-assist-v2`?
> 2. Attempt to create a new project called `saas-store` via MCP? (Note: Free tier accounts are limited to 2 active projects. If you already have 2, this might require restoring or upgrading, so using an existing project or setting up local Supabase docker is alternative).
> 3. Connect to a custom Supabase connection string that you will provide in `.env`?

> [!NOTE]
> **Prisma Setup**: We will initialize Prisma to run in JavaScript mode. We will create the schema and deploy migrations or write migrations to the Supabase PostgreSQL database.

Please review the plan. Once approved, we will proceed to start Phase 1.
