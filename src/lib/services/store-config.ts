import 'server-only';
import type {Prisma, PrismaClient} from '@prisma/client';
import {prisma, hasDatabase} from '../db';
import {normalizePixDiscountPercent} from '../pix-discount';
import {normalizeSocialLinks, type SocialLinks} from '../social-links';

// Configuração da loja (linha única "default"): desconto Pix e redes
// sociais do rodapé. Leitura nunca quebra a loja: sem banco, sem linha
// ou com erro, vale 0 (desconto desligado) e nenhum ícone social —
// preço cheio e rodapé sem links são o comportamento seguro.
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

// Redes sociais do rodapé: só URLs https válidas de redes conhecidas.
// Sem banco/erro, retorna vazio (nenhum ícone aparece).
export async function getSocialLinks(): Promise<SocialLinks> {
  if (!hasDatabase()) return {};
  try {
    const row = await prisma.storeConfig.findUnique({
      where: {id: 'default'},
      select: {socialLinks: true},
    });
    return normalizeSocialLinks(row?.socialLinks);
  } catch {
    return {};
  }
}

export async function saveSocialLinks(links: SocialLinks): Promise<SocialLinks> {
  const socialLinks = normalizeSocialLinks(links);
  const row = await prisma.storeConfig.upsert({
    where: {id: 'default'},
    create: {id: 'default', socialLinks},
    update: {socialLinks},
    select: {socialLinks: true},
  });
  return normalizeSocialLinks(row.socialLinks);
}
