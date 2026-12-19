# SentryTemp: API + web UI in one image (SQLite, no external services needed)

# ---- Build ------------------------------------------------------------------
FROM node:20-alpine AS build
WORKDIR /app

COPY tsconfig.base.json ./
COPY backend/package*.json backend/
COPY frontend/package*.json frontend/
RUN cd backend && npm ci
RUN cd frontend && npm ci

COPY backend backend
COPY frontend frontend
RUN cd backend && npm run build:production
RUN cd frontend && npm run build

# Production-only backend dependencies
RUN cd backend && npm ci --omit=dev

# ---- Runtime ----------------------------------------------------------------
FROM node:20-alpine AS production
RUN apk add --no-cache dumb-init curl && npm install -g serve@14 && npm cache clean --force

WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -S sentrytemp -u 1001 -G nodejs \
    && mkdir -p /app/data /app/backend/logs /app/backend/uploads \
    && chown -R sentrytemp:nodejs /app

COPY --from=build --chown=sentrytemp:nodejs /app/backend/node_modules ./backend/node_modules
COPY --from=build --chown=sentrytemp:nodejs /app/backend/dist ./backend/dist
COPY --from=build --chown=sentrytemp:nodejs /app/backend/db ./backend/db
COPY --from=build --chown=sentrytemp:nodejs /app/backend/package.json ./backend/package.json
COPY --from=build --chown=sentrytemp:nodejs /app/frontend/build ./frontend/build

ENV NODE_ENV=production \
    PORT=5003 \
    DB_FILE=/app/data/SentryTemp.db

VOLUME ["/app/data"]
EXPOSE 5003 3000
USER sentrytemp

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD curl -fs http://localhost:5003/health || exit 1

ENTRYPOINT ["dumb-init", "--"]
CMD ["sh", "-c", "cd /app/backend && node dist/server.js & serve -s /app/frontend/build -l 3000 & wait -n"]
