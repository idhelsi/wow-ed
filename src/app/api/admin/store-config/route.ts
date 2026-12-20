import {NextResponse} from 'next/server';
import {hasDatabase} from '@/lib/db';
import {isAdmin, unauthorized} from '@/lib/auth';
import {dbMissing, invalid, checkOrigin} from '@/lib/api';
import {storeConfigSchema} from '@/lib/validation';
import {getPixDiscountPercent, savePixDiscountPercent} from '@/lib/services/store-config';

// Desconto Pix da loja: admin lê e salva o percentual (0-50, 0 desliga).
// Escrita somente com ADMIN_TOKEN, mesmo padrão das outras rotas admin.
export async function GET(req: Request) {
  if (!isAdmin(req)) return unauthorized();
  if (!hasDatabase()) return dbMissing();
  return NextResponse.json({pixDiscountPercent: await getPixDiscountPercent()});
}

export async function PUT(req: Request) {
  if (!isAdmin(req)) return unauthorized();
  const o = checkOrigin(req); if (o) return o;
  if (!hasDatabase()) return dbMissing();
  const p = storeConfigSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return invalid('Informe um desconto Pix inteiro de 0 a 50.');
  const pixDiscountPercent = await savePixDiscountPercent(p.data.pixDiscountPercent);
  return NextResponse.json({pixDiscountPercent});
}
