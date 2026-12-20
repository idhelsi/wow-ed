import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');

test('header com busca central, drawer e balão do carrinho',()=>{
 const h=read('src/components/header.tsx');
 assert.match(h,/Buscar produto ou palavra-chave/);
 assert.match(h,/name="q"/);
 assert.match(h,/name="cat"/);
 assert.match(h,/aria-label="Abrir menu"/);
 assert.match(h,/role="dialog" aria-modal="true" aria-label="Menu da loja"/);
 assert.match(h,/Categorias/);
 assert.match(h,/Meus pedidos/);
 assert.doesNotMatch(h,/href="\/admin"/);
 assert.match(h,/cart-popover/);
 assert.match(h,/aria-label="Resumo do carrinho"/);
 assert.match(h,/Finalizar/);
 assert.match(h,/Ver carrinho/);
 assert.match(h,/Escape/);
});

test('checkout Meu Carrinho em duas colunas com métodos honestos',()=>{
 const page=read('src/app/checkout/page.tsx');
 const css=read('src/app/globals.css');
 assert.match(page,/Meu Carrinho/);
 assert.match(page,/Continuar Comprando/);
 assert.match(page,/checkout-grid/);
 assert.match(page,/Formas de Pagamento/);
 assert.match(page,/Mercado Pago — Pix ou cartão/);
 assert.match(page,/Inter — Pix PJ/);
 assert.match(page,/Em breve/);
 assert.match(page,/Limpar Carrinho/);
 assert.match(css,/\.checkout-grid\{display:grid;grid-template-columns:minmax\(0,1\.55fr\)/);
 assert.match(css,/\.cart-popover\{/);
 assert.match(css,/\.shop-drawer\{/);
 assert.match(css,/:focus-visible/);
});

test('sem promessas de pagamento/recurso que não existe',()=>{
 const page=read('src/app/checkout/page.tsx');
 const header=read('src/components/header.tsx');
 for(const src of [page,header]){
  assert.doesNotMatch(src,/Apple\s?Pay/i);
  assert.doesNotMatch(src,/Google\s?Pay/i);
  assert.doesNotMatch(src,/cupom|voucher|drops/i);
 }
});

test('só uma busca: a do header, sem campo duplicado no catálogo',()=>{
 const home=read('src/app/page.tsx');
 const header=read('src/components/header.tsx');
 assert.match(header,/id="shop-search-input"/);
 assert.doesNotMatch(home,/Buscar produto\.\.\./);
 assert.doesNotMatch(home,/<input name="q"/);
 assert.match(home,/<h2>Catálogo<\/h2>/);
 assert.match(home,/Resultados para/);
 assert.match(home,/Limpar busca/);
 assert.match(home,/categoryLabels/);
});

test('select do header sem hover de caixinha, foco sutil na barra',()=>{
 const css=read('src/app/globals.css');
 const header=read('src/components/header.tsx');
 assert.match(header,/shop-search-select-wrap/);
 assert.match(header,/shop-search-chevron/);
 assert.match(css,/\.shop-search select\{[^}]*appearance:none/);
 assert.match(css,/\.shop-search select:hover,\.shop-search select:focus,\.shop-search select:active\{background:transparent;border:0;box-shadow:none;outline:none\}/);
 assert.match(css,/\.shop-search:focus-within\{box-shadow:/);
 assert.match(css,/\.shop-header \.shop-search select:focus-visible[^{]*\{outline:none/);
});

test('painel do usuário no avatar só com itens reais',()=>{
 const a=read('src/components/auth-dialog.tsx');
 assert.match(a,/Olá, \{user\.name\.split\(' '\)\[0\]\}!/);
 assert.match(a,/Meus pedidos/);
 assert.match(a,/Meu perfil/);
 assert.match(a,/user-panel-logout/);
 assert.match(a,/aria-label="Menu da minha conta"/);
 assert.doesNotMatch(a,/Carteira|Drops|saldo|desejos/i);
 assert.doesNotMatch(a,/href="\/admin"/);
});
