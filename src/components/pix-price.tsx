import {money} from '@/data/products';
import {normalizePixDiscountPercent, pixPriceCents} from '@/lib/pix-discount';

// Preço com desconto Pix (card, página do produto e carrossel).
// Percentual 0 = visual atual intacto, sem nenhuma linha extra.
// Com desconto: preço Pix em destaque, preço cheio no cartão e parcela.
export function PixPrice({price, oldPrice, pixDiscountPercent = 0, variant = 'block'}: {
  price: number;
  oldPrice?: number;
  pixDiscountPercent?: number;
  variant?: 'block' | 'carousel';
}) {
  const percent = normalizePixDiscountPercent(pixDiscountPercent);
  if (!percent) {
    return variant === 'carousel'
      ? <strong>{money(price)}</strong>
      : <div className="price">{oldPrice && <s>{money(oldPrice)}</s>} {money(price)}</div>;
  }
  const pixPrice = pixPriceCents(Math.round(price * 100), percent) / 100;
  if (variant === 'carousel') {
    return <>
      <strong className="pix-price">{money(pixPrice)}</strong>
      <span className="pix-price-label">no Pix (-{percent}%)</span>
      <span className="pix-card-price">{money(price)} no cartão · ou 12x de {money(price / 12)} no cartão</span>
    </>;
  }
  return <div className="price pix-price-block">
    {oldPrice && <s>{money(oldPrice)}</s>}
    <span className="pix-price">{money(pixPrice)}</span>
    <span className="pix-price-label">no Pix (-{percent}%)</span>
    <span className="pix-card-price">{money(price)} no cartão</span>
    <span className="pix-installments">ou 12x de {money(price / 12)} no cartão</span>
  </div>;
}
