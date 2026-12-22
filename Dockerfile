# syntax=docker/dockerfile:1

FROM node:20-alpine AS builder
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=80 \
    HOST=0.0.0.0 \
    STATIC_DIR=/app/out \
    DATA_DIR=/data

RUN addgroup -S app && adduser -S -G app app \
    && mkdir -p /data/uploads \
    && chown -R app:app /data

COPY --from=builder /app/out ./out
COPY server ./server
COPY package.json ./

RUN chown -R app:app /app

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/health || exit 1

CMD ["node", "server/index.mjs"]
