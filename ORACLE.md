# wow-ed na Oracle Cloud Always Free + Coolify

Estado: **preparado e testado localmente, nada criado nem publicado**.
A Vercel continua sendo a produção e a preparação da Cloudflare
(`CLOUDFLARE.md`) não foi alterada. Este guia é para quando você aprovar
criar a conta e subir — cada passo externo pede seu sim antes.

## A ideia em 30 segundos

```
Internet ──HTTPS──> VM Oracle (São Paulo, ARM) ──> Coolify (proxy + HTTPS)
                                                      └─> container wow-ed :3000
Banco: continua no Neon (não muda junto; menos risco na virada)
```

- VM Ampere A1 Always Free roda Docker; o Coolify é o painel que builda do
  GitHub, gera o certificado HTTPS (Let's Encrypt) e reinicia a loja se cair.
- A loja roda igual à Vercel (Next standalone em container, Prisma via TCP
  para o Neon). Pagamento continua desligado/"Em breve" até você ligar.
- Custo esperado: R$ 0 no Always Free, se ficar dentro dos limites.

## Arquivos desta preparação

| Arquivo | Para quê |
|---|---|
| `Dockerfile` | Imagem multi-stage (deps → build standalone → runtime). Multi-arch: builda na VM ARM64 e em PC x86_64. Tem estágio `migrator` separado. |
| `.dockerignore` | Segredos (`.env*`, `.dev.vars*`, `*.pem/*.key/*.crt`), `node_modules`, `.next` etc. fora da imagem. |
| `docker-compose.oracle.yml` | Exemplo manual + serviço `migrate` (perfil) para migrations controladas. |
| `.env.oracle.example` | Só os nomes das variáveis, sem valores. |
| `next.config.ts` | `output:'standalone'` só quando `NEXT_OUTPUT_STANDALONE=1` (o Dockerfile define). Vercel/Cloudflare não definem e não mudam. |

> ⚠️ Antes de tudo: estes arquivos (e o restante do trabalho local) precisam
> ser **commitados e enviados ao GitHub** para o Coolify enxergar — isso é
> uma ação externa separada, com seu sim. Nada foi subido nesta preparação.

## Passo 1 — Conta Oracle (região São Paulo)

1. Criar conta em oracle.com/cloud/free. Pede cartão só para verificação;
   conta Always Free não cobra sem você fazer upgrade para Pay As You Go.
2. Na criação, escolher a **home region Brazil East (São Paulo)**,
   `sa-saopaulo-1`. Atenção: a home region **não muda depois**, e é nela
   que valem os recursos Always Free.
3. Ativar MFA na conta Oracle logo no primeiro acesso.

## Passo 2 — VM Ampere A1 (2 OCPU / 12 GB, Ubuntu)

1. Compute → Instances → Create instance.
2. Image: **Canonical Ubuntu 24.04** (aarch64/ARM). Shape:
   **VM.Standard.A1.Flex** com **2 OCPU e 12 GB** (dentro do Always Free;
   confira o selo "Always Free-eligible" na tela antes de confirmar —
   se o limite exibido for menor, use o maior tamanho com o selo).
3. Gerar/baixar a **chave SSH** e guardar fora do PC também (sem ela, sem
   acesso). Usuário padrão: `ubuntu`.
4. Rede: VCN padrão com subnet pública e **IP público**; se possível,
   reservar o IP (reserved public IP) para ele não mudar se a VM reiniciar.
5. Se der erro de capacidade ("Out of host capacity", comum no A1 em SP):
   tentar outro Availability Domain ou repetir em outro horário. Não
   trocar para shape pago sem perceber.

## Passo 3 — Portas (Security List / NSG da VCN)

Liberar entrada (ingress) só isto:

| Porta | Para quê | Origem |
|---|---|---|
| 22 | SSH | Só o seu IP, se possível |
| 80 | HTTP (proxy/Let's Encrypt) | 0.0.0.0/0 |
| 443 | HTTPS da loja | 0.0.0.0/0 |
| 8000 | Painel do Coolify | **Temporária**: só seu IP e fechar/restringir depois do 1º acesso |

**Não abrir a 3000** (loja) nem banco: o container só escuta em localhost
atrás do proxy. Se algo não responder mesmo com a Security List certa,
lembre que a imagem Ubuntu da Oracle também tem firewall no sistema
(iptables/ufw) — liberar 80/443 lá também, sem desligar o firewall inteiro.

## Passo 4 — Instalar o Coolify na VM

```bash
ssh -i <sua-chave> ubuntu@<ip-da-vm>
sudo apt update && sudo apt upgrade -y
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash
```

(Comando oficial do Coolify — confira em coolify.io/docs antes de rodar.)
Depois abrir `http://<ip-da-vm>:8000`, criar o usuário admin com senha
forte e ativar 2FA. Em seguida, restringir/fechar a 8000 na Oracle e,
quando tiver domínio, acessar o painel por um subdomínio com HTTPS
(ex.: `coolify.seudominio.com`) em vez de IP:8000.

## Passo 5 — Criar a aplicação no Coolify

1. Conectar o GitHub (GitHub App do Coolify) e escolher o repositório
   `wow-ed`, branch principal.
2. Build Pack: **Dockerfile**. Porta exposta: **3000**.
3. Healthcheck: caminho `/api/checkout/availability` (o Dockerfile já traz
   um; esse endpoint é público, só booleanos + % Pix, sem segredos).
   Ele confirma que o processo web está vivo; com erro de banco ele ainda
   responde 200 (fallback seguro), então não é teste de banco/pagamento.
4. Não usar "pre-deployment command" para migrations automáticas a cada
   deploy sem controle — migration é o passo 7, separado.

## Passo 6 — Variáveis (nomes em `.env.oracle.example`)

Cadastrar no painel do Coolify copiando os valores **direto da Vercel**
(Settings → Environment Variables) para o Coolify — nunca colar segredo em
chat, código ou Git.

- Obrigatórias: `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_TOKEN`,
  `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `NEXT_PUBLIC_APP_URL`.
- `NEXT_PUBLIC_APP_URL`: URL pública final da loja. Marcar no Coolify como
  disponível **também no build** (variável `NEXT_PUBLIC_*` é embutida no
  build; trocar depois exige novo deploy).
- Pagamento: `MERCADO_PAGO_*` e `INTER_*` vazios = desligado, igual hoje.
  Certificado/chave do Inter, se um dia ligar: arquivo na VM montado como
  volume somente leitura no container (`INTER_CERT_PATH`/`INTER_KEY_PATH`
  apontando para dentro do container) — nunca dentro da imagem/Git.
- `ORDER_PENDING_TTL_MINUTES`: opcional, igual à Vercel.
- **Não** definir `CLOUDFLARE_WORKER` na VM (lá o Prisma usa TCP normal).

## Passo 7 — Migrations (separado, sob controle)

A loja **não** roda migration no boot. Rodar só quando houver migration
nova, nesta ordem: backup do Neon (passo 10) → conferir → aplicar.

Opção A — do seu PC (mais simples; usa a `DATABASE_URL` de produção só
nesse comando, sem salvar em arquivo do repo):

```bash
npx prisma migrate status   # confere o que falta
npx prisma migrate deploy   # aplica (equivale a npm run db:migrate)
```

Opção B — na VM, com o compose deste repo (serviço `migrate`, perfil
separado; precisa de `.env.oracle` preenchido só na VM):

```bash
docker compose -f docker-compose.oracle.yml --profile migrate run --rm migrate
```

Na primeira subida, se o banco é o mesmo Neon da Vercel, as migrations já
estão aplicadas e o `status` mostra "up to date" — nada a fazer.

## Passo 8 — Domínio e HTTPS

1. Testar primeiro num **subdomínio de teste** (ex.: `teste.seudominio.com`)
   apontando registro A para o IP da VM, com a Vercel ainda no ar.
   Cuidado: se usar o mesmo `DATABASE_URL` de produção, pedidos/cadastros
   no teste são reais. Para teste isolado, usar uma branch do Neon.
2. No Coolify, informar o domínio na aplicação; ele emite o certificado
   Let's Encrypt automaticamente (precisa da porta 80 aberta e do DNS já
   propagado). Se o DNS estiver na Cloudflare, deixar o registro em
   "DNS only" (nuvem cinza) para o certificado sair sem conflito.
3. Conferir no subdomínio: home, catálogo, login, admin, checkout
   "Em breve" e os headers de segurança.
4. Virada: baixar o TTL do DNS um dia antes, apontar o domínio principal
   para a VM, atualizar `NEXT_PUBLIC_APP_URL` e redeployar. URLs de
   webhook (Mercado Pago/Inter) só mudam quando o pagamento for ligado.

## Passo 9 — Rollback para a Vercel

- Não apagar o projeto da Vercel na virada: deixar no ar por pelo menos
  algumas semanas.
- Se algo der errado: apontar o DNS de volta para a Vercel (por isso o TTL
  baixo) e a loja volta como estava — o banco é o mesmo Neon.
- Para o rollback funcionar, migrations devem ser compatíveis com a versão
  anterior do código (adicionar coluna/tabela antes; remover só depois que
  a versão nova estiver firme).

## Passo 10 — Backup

- **Neon**: antes de qualquer migration, criar branch/snapshot no painel
  do Neon. Além disso, agendar `pg_dump` periódico guardado **fora da VM**
  (PC/nuvem) e testar restaurar uma vez — backup sem teste não é backup.
- **VM/Coolify**: snapshot do boot volume na Oracle de vez em quando e
  backup das configurações do Coolify (ele tem rotina própria; guardar a
  chave de criptografia dele fora da VM, senão o backup não abre).
- Chave SSH e senhas (Oracle, Coolify) em gerenciador de senhas.

## Passo 11 — Monitoramento e segurança contínua

- Monitor externo gratuito (UptimeRobot/Better Stack) pingando
  `https://<dominio>/api/checkout/availability` a cada 5 min, com alerta
  no e-mail/celular. O healthcheck do Docker/Coolify reinicia container
  travado, mas não avisa se a VM inteira cair.
- Olhar de vez em quando no Coolify: uso de CPU/RAM/disco e logs da loja
  (compose já limita log a 10 MB × 3). Build na VM de 2 OCPU funciona,
  mas é mais lento que na Vercel.
- Atualizações: `sudo apt update && sudo apt upgrade` mensal (ou
  unattended-upgrades para segurança), atualizar Coolify e Docker pelo
  painel/rotina oficial, sempre com a Vercel de rollback.
- SSH só por chave (desligar login por senha), considerar fail2ban,
  2FA em Oracle/Coolify/GitHub, painel do Coolify nunca aberto para o
  mundo na 8000.
- Criar alerta de orçamento na Oracle mesmo no Always Free, para perceber
  qualquer recurso pago criado sem querer.

## Riscos e limites (honesto)

- **Capacidade A1 em São Paulo** pode faltar na criação (tentar de novo).
- **Uma VM só = ponto único de falha**: sem alta disponibilidade; se a VM
  cair, a loja cai até voltar (rollback é o DNS para a Vercel).
- Always Free pode recuperar recursos **ociosos** e a conta pode ser
  encerrada por inatividade/violação — loja no ar e acessos periódicos
  reduzem o risco, mas não é garantia de empresa paga.
- Você vira o "sysadmin": atualizações, backup e monitoramento são seus
  (passos 10–11). Na Vercel isso é automático.
- Latência: VM em SP + Neon (região atual do banco) — conferir se o Neon
  está numa região próxima (ex.: sa-east-1) para não somar atraso.

## Teste local (sem Oracle, para validar a imagem)

```bash
docker build -t wow-ed:oracle .
docker run --rm -p 127.0.0.1:3000:3000 --env-file .env.oracle wow-ed:oracle
curl http://127.0.0.1:3000/api/checkout/availability
```

Sem `.env.oracle`/banco a loja sobe em modo demo (catálogo de exemplo,
pagamento "Em breve"), igual ao preview da Cloudflare.
