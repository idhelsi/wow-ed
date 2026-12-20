import 'server-only';
import type {Prisma, PrismaClient} from '@prisma/client';
import {prisma, hasDatabase} from '../db';
import {normalizePixDiscountPercent} from '../pix-discount';

// Configuração da loja (linha única "default"). Hoje só o desconto Pix.
// Leitura nunca quebra a loja: sem banco, sem linha ou com erro, vale 0
// (desconto desligado) — preço cheio é o comportamento seguro.
export async function getPixDiscountPercent(
  client: PrismaClient | Prisma.TransactionClient = prisma,
): Promise<number> {
  if (!hasDatabase()) return 0;
  try {
    const row = await client.storeConfig.findUnique({
      where: {id: 'default'},
      select: {pixDiscountPercent: true},
    });
    return normalizePixDiscountPercent(row?.pixDiscountPercent ?? 0);
  } catch {
    return 0;
  }
}

export async function savePixDiscountPercent(percent: number): Promise<number> {
  const pixDiscountPercent = normalizePixDiscountPercent(percent);
  const row = await prisma.storeConfig.upsert({
    where: {id: 'default'},
    create: {id: 'default', pixDiscountPercent},
    update: {pixDiscountPercent},
    select: {pixDiscountPercent: true},
  });
  return normalizePixDiscountPercent(row.pixDiscountPercent);
}
