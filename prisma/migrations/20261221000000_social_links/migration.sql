-- Redes sociais do rodapé cadastráveis no admin (StoreConfig.socialLinks,
-- JSON com URLs https por rede; vazio = nenhum ícone, sem padrão inventado).
-- Idempotente: pode rodar de novo sem erro e sem sobrescrever o que o
-- admin já configurou (desconto Pix ou redes sociais).
CREATE TABLE IF NOT EXISTS "StoreConfig" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "pixDiscountPercent" INTEGER NOT NULL DEFAULT 0,
    "socialLinks" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreConfig_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "StoreConfig" ADD COLUMN IF NOT EXISTS "socialLinks" JSONB NOT NULL DEFAULT '{}'::jsonb;

INSERT INTO "StoreConfig" ("id", "pixDiscountPercent", "socialLinks", "createdAt", "updatedAt")
VALUES ('default', 0, '{}'::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
