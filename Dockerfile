# glibc base: the Claude Agent SDK ships its native CLI as @anthropic-ai/claude-agent-sdk-linux-x64.
FROM node:22.24.0-bookworm-slim AS build
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build
RUN pnpm --filter @nestly/api deploy --prod --legacy /out/api

FROM node:22.24.0-bookworm-slim AS runtime
RUN apt-get update \
  && apt-get install -y --no-install-recommends tzdata \
  && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
  TZ=America/Sao_Paulo \
  HOME=/home/node \
  PORT=3000

# Same relative layout as the monorepo: the api serves ../../web/dist from its dist folder.
WORKDIR /app/apps/api
COPY --from=build --chown=node:node /out/api ./
COPY --from=build --chown=node:node /repo/apps/web/dist /app/apps/web/dist

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://localhost:' + process.env.PORT + '/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "dist/main.js"]
