// Desconto Pix configurável: lógica pura compartilhada entre servidor
// (checkout/admin) e telas (card, carrinho, checkout). Sem banco, sem
// segredo: o percentual vem do StoreConfig e é aplicado sempre em centavos.
export const PIX_DISCOUNT_MAX = 50;

export type PaymentMethod = 'pix' | 'card';

// Percentual válido é inteiro de 0 a 50. Qualquer outra coisa (texto, NaN,
// infinito, negativo) vira 0 = desconto desligado; acima do teto, trava em 50.
export function normalizePixDiscountPercent(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.min(PIX_DISCOUNT_MAX, Math.max(0, Math.trunc(value)));
}

// Desconto em centavos sobre o subtotal dos produtos, só no Pix.
// Arredonda para o centavo mais próximo (Math.round): 5% de R$ 9,99 = R$ 0,50.
export function pixDiscountCents(subtotalCents: number, percent: unknown, method: string): number {
  if (method !== 'pix') return 0;
  const pct = normalizePixDiscountPercent(percent);
  if (!pct || !Number.isFinite(subtotalCents) || subtotalCents <= 0) return 0;
  const subtotal = Math.round(subtotalCents);
  return Math.min(subtotal, Math.round((subtotal * pct) / 100));
}

// Preço final no Pix, em centavos (para exibição em card/produto/carrossel).
export function pixPriceCents(priceCents: number, percent: unknown): number {
  if (!Number.isFinite(priceCents) || priceCents <= 0) return 0;
  const price = Math.round(priceCents);
  return price - pixDiscountCents(price, percent, 'pix');
}
