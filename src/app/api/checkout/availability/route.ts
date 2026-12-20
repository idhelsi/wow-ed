import {NextResponse} from 'next/server';
import {publicPaymentAvailability} from '@/lib/payments';
import {getPixDiscountPercent} from '@/lib/services/store-config';

// Só booleanos de disponibilidade + o percentual público do desconto Pix,
// para a tela decidir antes de pedir dados pessoais. Nenhum detalhe de
// configuração ou credencial sai daqui.
export async function GET() {
  return NextResponse.json(
    {...publicPaymentAvailability(), pixDiscountPercent: await getPixDiscountPercent()},
    {headers: {'Cache-Control': 'no-store'}},
  );
}
