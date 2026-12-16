FROM oven/bun:1

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3030

RUN chown bun:bun /app
COPY --chown=bun:bun package.json bun.lock ./
USER bun
RUN bun install --production --frozen-lockfile

COPY --chown=bun:bun . .

EXPOSE 3030

ENTRYPOINT ["bun", "run", "src/index.ts"]
