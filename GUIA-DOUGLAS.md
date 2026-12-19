# Guia do Douglas — wow-ed

Este guia é para você ver e mexer em cada parte sem se perder. Não apague a Giga Tech ainda: primeiro teste tudo no wow-ed, e só depois troque o destaque/link.

## 0. Já está no ar (2026-12-19)
- Loja: https://wow-ed.vercel.app
- Admin: https://wow-ed.vercel.app/admin
- GitHub: https://github.com/idhelsi/wow-ed (67 arquivos)
- Banco: Neon Postgres criado e conectado na Vercel; tabelas e produtos iniciais carregados.

### Seu primeiro teste no admin (5 minutos, sem risco)
1. Abra direto a página das variáveis (no celular não precisa caçar menu): https://vercel.com/helsis-projects-b05d27aa/wow-ed/settings/environment-variables
   - Se pedir login, entre na sua conta da Vercel e abra o link de novo.
   - Caminho manual: projeto **wow-ed → Settings → Environment Variables** (no celular, Settings pode ficar nos três pontinhos/menu do projeto).
2. Na lista de variáveis, ache a linha `ADMIN_TOKEN`. Toque no olho/**Reveal** dessa linha para mostrar o valor e copie. **Não mande esse valor no chat nem em print** — ele é a senha do admin. Se a lista não mostrar `ADMIN_TOKEN`, não crie outra: avise antes, porque criar/trocar muda a senha do admin.
3. Abra https://wow-ed.vercel.app/admin, cole o token e clique **Carregar**. Devem aparecer produtos e pedidos.
4. Teste seguro: crie um produto chamado `Produto teste`, slug `produto-teste`, categoria `gold`, preço `1`, estoque `1`, status **DRAFT** (rascunho, não aparece na loja) e salve.
5. Confira que ele aparece na lista do admin, depois clique **Excluir** nele. Se salvou e excluiu, o admin + banco estão funcionando de verdade.
6. Para um produto real aparecer na loja, use status **ACTIVE**. `DRAFT`/`ARCHIVED` ficam escondidos.

Ainda **não divulgar para vender** antes de: testar cadastro/login e checkout no site no ar, configurar pagamento real (Mercado Pago/Inter) e decidir a verificação de e-mail de visitante e a expiração de pedido pendente (seção 13). A Giga Tech continua como reserva.

## 1. Ver o site no seu computador (local)
1. Abra o terminal na pasta do projeto:
   ```bash
   cd ~/workspace/wow-ed
   npm install
   npm run dev
   ```
2. Abra no navegador: http://localhost:3000
3. Páginas para olhar:
   - Loja: `/`
   - Carrinho: `/carrinho`
   - Checkout: `/checkout`
   - Cadastro: `/cadastro`
   - Login: `/login`
   - Pedidos: `/pedidos`
   - Admin: `/admin`
4. Para parar o servidor: `Ctrl + C` no terminal.

Sem banco configurado, a loja abre com produtos de exemplo e checkout demo. Cadastro, login, carrinho salvo, admin salvando produto e pedidos reais precisam do banco abaixo.

## 2. Criar o banco Postgres grátis (Neon ou Vercel)
### Opção Neon (mais simples)
1. Entre em https://neon.tech e crie conta.
2. Clique em **Create project**.
3. Nome: `wow-ed`. Região: escolha a mais perto do Brasil se aparecer.
4. Depois de criar, procure **Connection string** / **Connect**.
5. Copie a URL que começa com `postgresql://...`. Ela é a sua `DATABASE_URL`.
6. Guarde essa URL como senha. Não poste no GitHub, não mande em print público.

### Opção Vercel Postgres/Storage
1. Na Vercel, abra seu projeto.
2. Vá em **Storage**.
3. Crie/conecte um banco Postgres/Neon.
4. A Vercel costuma criar `DATABASE_URL` automaticamente nas Environment Variables.

## 3. Configurar local com banco
1. Na pasta do projeto, copie o exemplo:
   ```bash
   cp .env.example .env.local
   ```
2. Abra `.env.local` e preencha:
   ```bash
   DATABASE_URL=postgresql://...copiada-do-neon...
   AUTH_SECRET=<redacted>
   ADMIN_TOKEN=<redacted>
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   MERCADO_PAGO_ACCESS_TOKEN=
   MERCADO_PAGO_WEBHOOK_SECRET=<redacted>
   INTER_CLIENT_ID=
   INTER_CLIENT_SECRET=<redacted>
   INTER_PIX_KEY=
   INTER_CERT_PATH=
   INTER_KEY_PATH=
   INTER_WEBHOOK_SECRET=<redacted>
   ```
3. Crie as tabelas e produtos iniciais:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Rode de novo:
   ```bash
   npm run dev
   ```
5. Teste cadastro em `/cadastro`, login em `/login`, adicione produto no carrinho, finalize checkout demo e veja `/pedidos`.

## 4. Subir no GitHub
1. Crie um repositório novo no GitHub chamado `wow-ed` (pode ser privado primeiro).
2. Na pasta do projeto:
   ```bash
   git init
   git add .
   git commit -m "feat: loja wow-ed com admin, banco e pagamentos"
   git branch -M main
   git remote add origin https://github.com/idhelsi/wow-ed.git
   git push -u origin main
   ```
3. Confira no GitHub se **não** subiu `.env.local`, certificado `.crt`, chave `.key` nem token. O `.gitignore` já bloqueia os principais.

## 5. Subir na Vercel
1. Entre na Vercel e clique em **Add New → Project**.
2. Importe o repositório `wow-ed` do GitHub.
3. Framework: **Next.js** (a Vercel detecta sozinha).
4. Antes de clicar Deploy, abra **Environment Variables** e adicione:
   - `DATABASE_URL` = URL do Neon/Postgres
   - `AUTH_SECRET` = segredo longo
   - `ADMIN_TOKEN` = segredo longo diferente
   - `NEXT_PUBLIC_APP_URL` = depois você troca pela URL final da Vercel
   - `MERCADO_PAGO_ACCESS_TOKEN` = token do Mercado Pago, se for usar
   - `MERCADO_PAGO_WEBHOOK_SECRET` = segredo do webhook MP, se configurar
   - Variáveis `INTER_*` = só se tiver conta PJ Inter e credenciais
5. Clique **Deploy**.
6. Quando sair a URL, volte em Environment Variables e ajuste `NEXT_PUBLIC_APP_URL` para ela. Faça **Redeploy**.
7. Rode migration/seed no banco de produção uma vez, do seu computador:
   ```bash
   DATABASE_URL="postgresql://..." npm run db:migrate
   DATABASE_URL="postgresql://..." npm run db:seed
   ```
   Não cole essa URL em lugar público.

## 6. Trocar Giga Tech pelo wow-ed sem apagar ainda
1. Não apague o projeto Giga Tech da Vercel agora.
2. Suba o wow-ed como projeto separado e teste a URL nova.
3. Se quiser usar o mesmo domínio/subdomínio depois: Vercel → projeto wow-ed → **Settings → Domains** → adicionar domínio. Se o domínio estiver no Giga Tech, remova de lá só quando o wow-ed estiver pronto.
4. Atualize links do portfólio/GitHub só depois de testar compra demo, login e admin.
5. Deixe a Giga Tech pausada/arquivada por alguns dias como reserva.

## 7. Acessar o admin e adicionar produto
1. Abra `/admin` no site.
2. Cole o valor de `ADMIN_TOKEN` que você colocou na Vercel/`.env.local`.
3. Clique **Carregar**.
4. Para adicionar: preencha nome, slug, descrição, categoria, preço, estoque, imagem URL, status e clique **Salvar produto**.
   - Slug é o endereço: ex. `100k-gold`, sem espaço e sem acento.
   - Categoria slug: `gold`, `montarias`, `pvp`, `keystone`, `sets` ou uma nova.
   - Status `ACTIVE` aparece na loja; `DRAFT`/`ARCHIVED` fica escondido.
5. Para editar: clique **Editar** no produto, mude e salve.
6. Para excluir: clique **Excluir** e confirme.

Se der “Não autorizado”, o token digitado está diferente do `ADMIN_TOKEN` do servidor. Se der “DATABASE_URL não configurada”, falta banco/env.

## 8. Ver clientes, pedidos e vendas
- No site: `/admin` mostra produtos e pedidos salvos no banco.
- Cliente logado vê só os próprios pedidos em `/pedidos`.
- No Neon: abra **Tables** para ver `Customer`, `Order`, `OrderItem`, `Payment`, `Product`, `Cart`.
- Venda paga de verdade só muda para `PAID` quando o webhook do Mercado Pago/Inter confirmar. Checkout demo fica `demo_pending`/`DEMO_PENDING`.

## 9. Mercado Pago
1. Crie aplicação no painel de desenvolvedores do Mercado Pago.
2. Copie o **Access Token** de teste primeiro.
3. Coloque em `MERCADO_PAGO_ACCESS_TOKEN` na Vercel.
4. Configure webhook para:
   `https://SUA-URL.vercel.app/api/webhooks/mercadopago`
5. Teste compra com conta/cartão de teste antes de usar token de produção.
6. Lembre: Mercado Pago cobra taxa por venda.

## 10. Inter Pix
1. Precisa conta PJ/CNPJ no Inter.
2. Crie aplicação no Inter Developers e pegue client id/secret, certificado e chave mTLS.
3. Configure as variáveis `INTER_*`.
4. Webhook: `https://SUA-URL.vercel.app/api/webhooks/inter`
5. Não suba certificado/chave para o GitHub.

## 11. Erros comuns
- **Cadastro/login 503**: falta `DATABASE_URL` ou banco fora do ar.
- **Admin 401**: `ADMIN_TOKEN` errado.
- **Produto não salva**: slug repetido, preço inválido ou banco sem migration.
- **Checkout demo não persiste**: falta `DATABASE_URL`.
- **Pagamento não vira PAID**: webhook não chegou, URL pública errada ou token/secret errado.
- **Build na Vercel falhou no Prisma**: confira `DATABASE_URL` e se o deploy rodou `prisma generate` no postinstall.

## 12. Checklist antes de divulgar
- [ ] Banco criado e seed rodado
- [ ] Cadastro/login testados
- [ ] Carrinho logado testado
- [ ] Admin adiciona/edita/exclui produto
- [ ] Checkout demo cria pedido
- [ ] Mercado Pago teste aprovado e webhook recebido
- [ ] `AUTH_SECRET` e `ADMIN_TOKEN` fortes e diferentes
- [ ] Nenhum segredo no GitHub
- [ ] `INTER_WEBHOOK_SECRET` configurado (sem ele o webhook do Inter recusa tudo, de propósito)
- [ ] Giga Tech ainda guardada como reserva

## 13. Auditoria de cadastro e vendas (2026-12-18)
Erros encontrados no código e já corrigidos localmente (ainda sem deploy):
1. **Webhook do Inter aberto**: sem `INTER_WEBHOOK_SECRET`, qualquer POST com o txid marcava o pedido como pago. Agora recusa sem segredo, confere se o valor recebido bate com o pedido e processa todos os Pix da notificação, não só o primeiro.
2. **Mercado Pago sem conferência de valor**: agora só marca `PAID` se valor e moeda (BRL) baterem com o pedido; pagamento recusado/cancelado cancela o pedido e **devolve o estoque**.
3. **Estoque preso**: se a criação da cobrança falhasse depois de baixar o estoque, o estoque nunca voltava. Agora o pedido é cancelado e o estoque devolvido.
4. **Clique duplo no checkout** podia criar dois pedidos: botão trava enquanto envia.
5. **Cadastro duplicado ao mesmo tempo** podia dar erro 500: agora responde "e-mail já cadastrado".
6. **Produto inválido no modo demo** dava erro 500: agora responde erro claro.

Pendente de decisão antes de divulgar:
- Quem compra **como visitante** ganha registro sem senha; depois não consegue criar conta com o mesmo e-mail (a tela agora explica e pede contato com a loja). O certo é verificação por e-mail para ativar a conta — sem isso, deixar criar senha direto permitiria a qualquer pessoa que saiba o e-mail tomar o histórico de pedidos.
- Pedido `PENDING` abandonado: **preparado localmente em 2026-12-19, ainda sem publicar** — expira após 2h (ajustável por `ORDER_PENDING_TTL_MINUTES`), cancela e devolve o estoque; a varredura roda ao abrir o catálogo e no checkout. Se o cliente pagar atrasado depois da expiração, o pedido só volta para `PAID` se ainda houver estoque; se o item já foi vendido, fica `CANCELLED` com pagamento `APPROVED` no admin para você reembolsar, sem vender o mesmo item duas vezes.
- O token do admin fica salvo no navegador (`localStorage`): use só no seu computador.

Ainda **não testado com banco real**: nesta máquina não há Postgres, então cadastro/login/checkout com banco só dá para validar depois de criar o Neon/Vercel Postgres e rodar migration + seed (seções 2–5).

## 14. Melhorias B7Store/B7Pizza aplicadas (2026-12-19)
Sem desfazer nada do que já existia, o wow-ed ganhou a arquitetura das aulas:
- **Server-first**: catálogo renderiza no servidor; só botão de adicionar, header e dialog são client. Filtros ficam na URL (`/?cat=gold&q=...`), dá para compartilhar link filtrado. Skeleton de carregamento (Suspense) enquanto o catálogo busca.
- **Camadas**: rota fina → service (`src/lib/services/`: checkout, cart, addresses) → schema Zod compartilhado front/back (`src/lib/validation.ts`). Erro de API sempre no mesmo envelope `{ok:false,message,error:{code,message}}`.
- **Carrinho Zustand mínimo**: navegador guarda só id/slug/quantidade; preço vem sempre do catálogo atual. Visitante tem espelho em cookie httpOnly (`/api/cart/guest`); ao logar/cadastrar, o servidor faz merge para o carrinho do banco e limpa o cookie.
- **Login em dialog por etapas**: botão Entrar abre dialog (sem trocar de página): e-mail → o site decide login ou cadastro. Páginas `/login` e `/cadastro` continuam existindo.
- **Endereços do cliente**: tabela `Address` + API `/api/addresses` (só o dono vê/edita). Checkout aceita endereço opcional e **congela** nome/e-mail/endereço no pedido — mudar o cadastro depois não altera pedido antigo. Checkbox salva o endereço na conta.
- **Pagamento em camada própria**: `src/lib/payments/` (fachada + Inter + Mercado Pago separados); webhook continua confirmando valor antes de marcar PAID.
- **Seed idempotente sem desfazer admin**: rodar `npm run db:seed` de novo não sobrescreve preço/estoque/status que você editou no admin.
- Migration nova: `20261219000000_addresses` — rode `npm run db:migrate` depois de criar o banco.
