# wow-ed

E-commerce Next.js + TypeScript para jogo original de fantasia sombria: gold, montarias, rush PvP, keystone e sets PvP/PvE. Design azul profundo, dourado envelhecido, roxo arcano e vermelho sangue, sem assets/marcas de terceiros.

## Funcionalidades
- Catálogo vindo do banco, busca/filtros e detalhe
- Admin completo: adicionar, editar e excluir produtos (categoria, preço, estoque, descrição, imagem URL, ícone, badge, entrega e status), protegido por `ADMIN_TOKEN`
- Cadastro/login de clientes com senha scrypt forte, sessão revogável no banco e cookie `httpOnly`, `secure` em produção e `sameSite=lax`
- Validação Zod, rate limit básico em login/cadastro/checkout, headers de segurança
- Pedidos da conta filtrados pelo dono (proteção IDOR)
- Carrinho guest local; ao logar, merge para carrinho persistido no banco com quantidade e snapshot de preço
- Checkout grava Customer, Order, OrderItem e Payment, valida preço/estoque no servidor e baixa estoque em transação
- Mercado Pago Checkout Pro (Pix/cartão) e Inter Pix PJ; sem credenciais, modo demo sem cobrança real
- Webhooks Mercado Pago (assinatura HMAC se secret configurado) e Inter atualizam pagamento/pedido

## Banco de dados
Prisma + PostgreSQL. Modelos: `Category`, `Product`, `Customer`, `AdminUser`, `Session`, `Cart`, `CartItem`, `Order`, `OrderItem`, `Payment`. Valores monetários em centavos.

Local com Postgres:
```bash
cp .env.example .env.local
# preencha DATABASE_URL, AUTH_SECRET e ADMIN_TOKEN
npm install
npm run db:migrate
npm run db:seed
npm run dev
```
Sem `DATABASE_URL`, catálogo/checkout rodam em demo local, mas admin, contas, carrinho persistido e pedidos reais exigem banco.

## Variáveis / Vercel
Configure na Vercel (nunca no client/Git):
```bash
DATABASE_URL=postgresql://...sslmode=require
AUTH_SECRET=<segredo longo>
ADMIN_TOKEN=<segredo longo>
NEXT_PUBLIC_APP_URL=https://seu-projeto.vercel.app
MERCADO_PAGO_ACCESS_TOKEN=
MERCADO_PAGO_WEBHOOK_SECRET=
INTER_CLIENT_ID=
INTER_CLIENT_SECRET=
INTER_PIX_KEY=
INTER_CERT_PATH=
INTER_KEY_PATH=
INTER_WEBHOOK_SECRET=
```
Use Postgres gerenciado compatível com Vercel (ex.: Neon/Supabase/Vercel Postgres). Rode migration/seed contra o banco de produção antes do primeiro uso:
```bash
DATABASE_URL=... npm run db:migrate
DATABASE_URL=... npm run db:seed
```
O `postinstall` roda `prisma generate`. Certificado/chave Inter não devem ir para Git; em serverless, prefira segredo/arquivo seguro da plataforma ou serviço externo — valide suporte mTLS do ambiente.

## Pagamentos
- Mercado Pago: crie aplicação, use Access Token de teste/produção e configure webhook `https://SEU_DOMINIO/api/webhooks/mercadopago`. Taxas do provedor podem incidir.
- Inter: exige conta PJ/CNPJ, aplicação Inter Developers, OAuth, certificado/chave mTLS, chave Pix e webhook `https://SEU_DOMINIO/api/webhooks/inter`.

## Scripts
```bash
npm run lint
npm test
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed
```

## Segurança
- Nunca commite `.env*`, tokens, certificado ou chave.
- Troque `AUTH_SECRET`/`ADMIN_TOKEN` por valores longos e únicos.
- Admin por token simples é MVP; para operação maior, evolua para login admin com MFA e auditoria.
- Rate limit atual é em memória por instância; em escala, use Redis/Upstash.
