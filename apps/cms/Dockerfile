# Monorepo-aware Payload CMS build. Build context = repo root (see infra/docker-compose.yml).
# Runs `next start` (not standalone) so the full source + tsx are present for `pnpm seed`.
FROM node:24-slim

RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@10.33.2 --activate

WORKDIR /repo
COPY . .
# Install only the CMS subtree (skips the excluded mobile app).
RUN pnpm install --no-frozen-lockfile --filter "@starmagic/cms..."

WORKDIR /repo/apps/cms
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm run build

EXPOSE 3001
ENV PORT=3001
CMD ["pnpm", "start"]
