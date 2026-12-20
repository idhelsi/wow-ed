-- Desconto Pix configurável no admin (StoreConfig, linha única "default")
-- + snapshot do percentual no pedido (discountCents já existia = valor).
-- Idempotente: pode rodar de novo sem erro e sem sobrescrever o percentual
-- que o admin já configurou.
CREATE TABLE IF NOT EXISTS "StoreConfig" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "pixDiscountPercent" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreConfig_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "pixDiscountPercent" INTEGER NOT NULL DEFAULT 0;

INSERT INTO "StoreConfig" ("id", "pixDiscountPercent", "createdAt", "updatedAt")
VALUES ('default', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
