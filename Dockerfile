
FROM node:22-bookworm-slim AS base

RUN apt-get update && apt-get install -y openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Instala as dependências
FROM base AS deps

COPY package.json package-lock.json ./
RUN npm ci

# Gera o Prisma Client e compila o Next.js
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN npm run build

# Imagem final
FROM base AS runner

ENV NODE_ENV=production

WORKDIR /app

COPY --from=builder /app ./

EXPOSE 3000

CMD ["npm", "run", "start"]
