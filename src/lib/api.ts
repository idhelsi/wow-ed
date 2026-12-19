import 'server-only';
import {NextResponse} from 'next/server';

// Envelope de erro único (padrão B7Store Backend): toda rota responde erro no
// mesmo formato. `message` fica no topo por compatibilidade com o front atual.
export function fail(code: string, message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {ok: false, message, error: {code, message, ...(details ? {details} : {})}},
    {status},
  );
}
export const unauthorized = () =>
  fail('UNAUTHORIZED', 'Não autorizado. Configure ADMIN_TOKEN e informe o token no painel.', 401);
export const dbMissing = () => fail('DB_NOT_CONFIGURED', 'DATABASE_URL não configurada', 503);
export const invalid = (message = 'Dados inválidos', details?: unknown) =>
  fail('VALIDATION_ERROR', message, 400, details);
