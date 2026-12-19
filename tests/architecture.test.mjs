import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');
test('server-first: home sem use client, filtros na URL, Suspense skeleton',()=>{
 const s=read('src/app/page.tsx');assert.doesNotMatch(s,/use client/);
 assert.match(s,/searchParams/);assert.match(s,/Suspense/);assert.match(s,/CatalogSkeleton/);
 assert.ok(fs.existsSync('src/app/loading.tsx'))});
test('envelope de erro e camadas rota/service/schema',()=>{
 assert.match(read('src/lib/api.ts'),/error: \{code, message/);
 for(const f of ['src/lib/services/checkout.ts','src/lib/services/cart.ts','src/lib/services/addresses.ts'])assert.ok(fs.existsSync(f),f);
 assert.match(read('src/app/api/checkout/route.ts'),/services\/checkout/)});
test('zustand carrinho mínimo + cookie httpOnly + merge login',()=>{
 assert.match(read('package.json'),/"zustand"/);
 const s=read('src/lib/store.tsx');assert.match(s,/partialize/);assert.match(s,/lines/);
 assert.match(read('src/lib/services/cart.ts'),/httpOnly:true/);
 assert.match(read('src/lib/services/cart.ts'),/mergeGuestCartOnLogin/);
 assert.match(read('src/app/api/auth/login/route.ts'),/mergeGuestCartOnLogin/)});
test('auth dialog etapas sem flash',()=>{
 const s=read('src/components/auth-dialog.tsx');
 assert.match(s,/'email'\|'login'\|'register'/);assert.match(s,/showModal/);assert.match(s,/auth\/identify/)});
test('endereço cliente e snapshot congelado no pedido',()=>{
 assert.match(read('prisma/schema.prisma'),/model Address/);
 assert.match(read('prisma/schema.prisma'),/shipRecipient/);
 assert.match(read('src/lib/services/checkout.ts'),/shipRecipient:a\?\.recipient/);
 assert.ok(fs.existsSync('prisma/migrations/20261219000000_addresses/migration.sql'))});
test('pagamento camada própria e seed idempotente sem desfazer admin',()=>{
 for(const f of ['src/lib/payments/index.ts','src/lib/payments/inter.ts','src/lib/payments/mercadopago.ts'])assert.ok(fs.existsSync(f),f);
 const seed=read('prisma/seed.ts');assert.match(seed,/upsert/);
 assert.doesNotMatch(seed,/update:\{[^}]*stock/);assert.doesNotMatch(seed,/update:\{[^}]*priceCents/)});
test('zod compartilhado front/back',()=>{
 assert.match(read('src/app/checkout/page.tsx'),/checkoutSchema\.safeParse/);
 assert.match(read('src/components/auth-dialog.tsx'),/loginSchema/);
 assert.match(read('src/app/api/checkout/route.ts'),/checkoutSchema\.safeParse/)});
