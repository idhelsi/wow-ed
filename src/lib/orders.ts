import 'server-only';
import {prisma} from './db';
import type {Prisma} from '@prisma/client';

// Cancela um pedido ainda PENDING e devolve o estoque baixado no checkout.
// Idempotente: se o pedido já saiu de PENDING (pago, cancelado etc.), não faz nada.
export async function cancelPendingOrder(orderId: string) {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const upd = await tx.order.updateMany({
      where: {id: orderId, status: 'PENDING'},
      data: {status: 'CANCELLED'},
    });
    if (!upd.count) return false;
    const items = await tx.orderItem.findMany({where: {orderId}});
    for (const item of items) {
      if (item.productId) {
        await tx.product.updateMany({
          where: {id: item.productId},
          data: {stock: {increment: item.quantity}},
        });
      }
    }
    return true;
  });
}
