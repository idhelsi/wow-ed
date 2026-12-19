import {NextResponse} from 'next/server';
import crypto from 'node:crypto';
import {prisma, hasDatabase} from '@/lib/db';
import {cancelPendingOrder} from '@/lib/orders';

function valid(req: Request, dataId: string) {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (!secret) return true; // status é confirmado na API do MP abaixo
  const sig = req.headers.get('x-signature') || '';
  const parts = Object.fromEntries(sig.split(',').map((x) => x.trim().split('=')));
  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${dataId};request-id:${req.headers.get('x-request-id') || ''};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  return expected.length === parts.v1.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
}

async function handle(req: Request) {
  const url = new URL(req.url);
  const body = await req.json().catch(() => ({}));
  const dataId = String(body?.data?.id || url.searchParams.get('data.id') || url.searchParams.get('id') || '');
  if (!valid(req, dataId)) return NextResponse.json({ok: false}, {status: 401});
  if (hasDatabase() && dataId && process.env.MERCADO_PAGO_ACCESS_TOKEN) {
    const res = await fetch(`https://api.mercadopago.com/v1/payments/${dataId}`, {
      headers: {Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`},
    });
    if (res.ok) {
      const pay = await res.json();
      const order = await prisma.order.findUnique({
        where: {code: String(pay.external_reference || '')},
      });
      if (order) {
        const paidCents = Math.round(Number(pay.transaction_amount) * 100);
        const amountOk = paidCents === order.totalCents && pay.currency_id === 'BRL';
        const approved = pay.status === 'approved' && amountOk;
        const dead = ['rejected', 'cancelled', 'refunded', 'charged_back'].includes(pay.status);
        const paymentData = {
          externalId: String(pay.id),
          status: approved ? 'APPROVED' : dead ? 'REJECTED' : 'PENDING',
          method: String(pay.payment_method_id || 'checkout_pro'),
          rawPayload: pay,
        } as const;
        const updated = await prisma.payment.updateMany({
          where: {orderId: order.id, provider: 'MERCADO_PAGO'},
          data: paymentData,
        });
        if (!updated.count) {
          await prisma.payment.create({
            data: {orderId: order.id, provider: 'MERCADO_PAGO', amountCents: order.totalCents, ...paymentData},
          });
        }
        if (approved) {
          await prisma.order.updateMany({
            where: {id: order.id, status: 'PENDING'},
            data: {status: 'PAID'},
          });
        } else if (dead) {
          // Pagamento recusado/cancelado: cancela o pedido e devolve o estoque.
          await cancelPendingOrder(order.id);
        }
      }
    }
  }
  return NextResponse.json({ok: true});
}

export const POST = handle;
export const GET = handle;
