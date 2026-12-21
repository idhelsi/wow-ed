import {NextResponse} from 'next/server';
import {hasDatabase} from '@/lib/db';
import {isAdmin, unauthorized} from '@/lib/auth';
import {dbMissing, invalid, checkOrigin} from '@/lib/api';
import {storeConfigSchema} from '@/lib/validation';
import {
  getPixDiscountPercent, savePixDiscountPercent,
  getSocialLinks, saveSocialLinks,
} from '@/lib/services/store-config';

// Configuração da loja: admin lê e salva desconto Pix (0-50, 0 desliga)
// e redes sociais do rodapé (só URLs https; vazio = sem ícone).
// Escrita somente com ADMIN_TOKEN, mesmo padrão das outras rotas admin.
export async function GET(req: Request) {
  if (!isAdmin(req)) return unauthorized();
  if (!hasDatabase()) return dbMissing();
  const [pixDiscountPercent, socialLinks] = await Promise.all([
    getPixDiscountPercent(),
    getSocialLinks(),
  ]);
  return NextResponse.json({pixDiscountPercent, socialLinks});
}

export async function PUT(req: Request) {
  if (!isAdmin(req)) return unauthorized();
  const o = checkOrigin(req); if (o) return o;
  if (!hasDatabase()) return dbMissing();
  const p = storeConfigSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return invalid('Informe um desconto Pix inteiro de 0 a 50 e/ou URLs https válidas das redes sociais.');
  const result: {pixDiscountPercent?: number; socialLinks?: Awaited<ReturnType<typeof saveSocialLinks>>} = {};
  if (p.data.pixDiscountPercent !== undefined) {
    result.pixDiscountPercent = await savePixDiscountPercent(p.data.pixDiscountPercent);
  }
  if (p.data.socialLinks !== undefined) {
    result.socialLinks = await saveSocialLinks(p.data.socialLinks);
  }
  return NextResponse.json(result);
}
