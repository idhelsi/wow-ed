-- Chat direto de dúvidas pré-compra: conversa (SupportMessage) + respostas
-- (SupportReply) do visitante e do admin, sem WhatsApp. O visitante acessa
-- com token aleatório no localStorage; no banco fica só o hash.
ALTER TABLE "SupportMessage" ADD COLUMN "tokenHash" TEXT;

CREATE UNIQUE INDEX "SupportMessage_tokenHash_key" ON "SupportMessage"("tokenHash");

CREATE TYPE "SupportAuthor" AS ENUM ('VISITOR', 'ADMIN');

CREATE TABLE "SupportReply" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "author" "SupportAuthor" NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportReply_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SupportReply_threadId_createdAt_idx" ON "SupportReply"("threadId", "createdAt");

ALTER TABLE "SupportReply" ADD CONSTRAINT "SupportReply_threadId_fkey"
    FOREIGN KEY ("threadId") REFERENCES "SupportMessage"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
