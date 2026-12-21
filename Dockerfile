# wow-ed — imagem para Oracle Cloud (VM Ampere A1 ARM64) / qualquer Docker x86_64.
# A imagem base node:22-bookworm-slim é multi-arch: o mesmo Dockerfile builda
# em ARM64 (Oracle A1) e em x86_64 (PC/servidor comum). Build na própria VM
# gera o Prisma Client/engine da arquitetura certa automaticamente.
#
# Uso no Coolify: Build Pack "Dockerfile", porta exposta 3000,
# healthcheck em /api/checkout/availability (já definido abaixo).
# Migrations NÃO rodam no boot: use o estágio `migrator` separadamente
# (ver ORACLE.md e docker-compose.oracle.yml).

# ---------- base ----------
FROM node:22-bookworm-slim AS base
# openssl: exigido pelo engine do Prisma; ca-certificates: HTTPS p/ Neon/APIs.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---------- dependências ----------
FROM base AS deps
COPY package.json package-lock.json ./
# O postinstall roda `prisma generate`, que precisa do schema presente.
COPY prisma/schema.prisma ./prisma/schema.prisma
RUN npm ci

# ---------- build Next (standalone) ----------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Ativa output:'standalone' no next.config.ts só neste build Docker.
# Vercel/Cloudflare não definem essa variável e não são afetadas.
ENV NEXT_OUTPUT_STANDALONE=1
# NEXT_PUBLIC_* é embutida no build: no Coolify, cadastre NEXT_PUBLIC_APP_URL
# como variável disponível também no build (build-time), com a URL final.
ARG NEXT_PUBLIC_APP_URL=""
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
RUN npx prisma generate && npm run build

# ---------- migrations (rodar separado, sob controle) ----------
# Imagem enxuta só com Prisma CLI + schema/migrations. Nunca é o CMD da loja.
# Exemplo: docker compose -f docker-compose.oracle.yml --profile migrate run --rm migrate
FROM base AS migrator
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY prisma ./prisma
USER node
CMD ["./node_modules/.bin/prisma", "migrate", "deploy"]

# ---------- runtime da loja ----------
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Standalone já traz server.js + node_modules rastreados pelo Next.
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
# O tracing do Next já inclui @prisma/client e node_modules/.prisma com o
# engine da arquitetura do build (verificado no build standalone local).
USER node
EXPOSE 3000
# Liveness: endpoint público existente, só booleanos + % Pix, sem segredos.
# Sem banco/erro de banco ele responde 200 (fallback seguro), ou seja,
# confirma que o processo web está vivo — não é teste de banco/pagamento.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/checkout/availability').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
