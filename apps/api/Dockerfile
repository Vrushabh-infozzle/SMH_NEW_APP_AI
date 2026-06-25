# Build context = repo root (see infra/docker-compose.yml).
FROM node:24-slim

RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@10.33.2 --activate

WORKDIR /repo
COPY . .
# Install only the API subtree (+ its @starmagic/contracts dep); skips the excluded mobile app.
RUN pnpm install --no-frozen-lockfile --filter "@starmagic/api..."
RUN pnpm --filter @starmagic/api exec prisma generate

WORKDIR /repo/apps/api
ENV NODE_ENV=production
EXPOSE 3000

# Apply pending migrations, then boot.
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && pnpm start"]
