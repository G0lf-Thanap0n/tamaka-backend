FROM oven/bun:1.4

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3030

COPY package.json bun.lock ./
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json apps/backend/package.json

RUN bun install --frozen-lockfile --production --filter tamaka-backend

COPY --chown=bun:bun apps/backend apps/backend

USER bun
WORKDIR /app/apps/backend

EXPOSE 3030

ENTRYPOINT ["bun", "run", "src/index.ts"]
