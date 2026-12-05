# SentryTemp - Production Docker Image
# Multi-stage build optimized for security and performance

# Base image with security updates
FROM node:18-alpine AS base

# Install security updates and essential tools
RUN apk update && apk upgrade && \
    apk add --no-cache \
    dumb-init \
    curl \
    bash \
    && rm -rf /var/cache/apk/*

# Create secure app directory
WORKDIR /app

# Create non-root user for security compliance
RUN addgroup -g 1001 -S nodejs && \
    adduser -S sentrytemp -u 1001 -G nodejs

# Dependencies stage
FROM base AS deps

# Copy package files for dependency installation
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install production dependencies
RUN npm ci --only=production && npm cache clean --force

# Install backend dependencies
WORKDIR /app/backend
RUN npm ci --only=production && npm cache clean --force

# Install frontend dependencies (for build)
WORKDIR /app/frontend  
RUN npm ci && npm cache clean --force

# Builder stage
FROM base AS builder

WORKDIR /app

# Copy all source code
COPY . .

# Install all dependencies including devDependencies
RUN npm install

# Build backend
WORKDIR /app/backend
RUN npm install && npm run build:production

# Build frontend for production
WORKDIR /app/frontend
RUN npm install && npm run build:production

# Final production image
FROM node:18-alpine AS production

# Install runtime security updates
RUN apk update && apk upgrade && \
    apk add --no-cache \
    dumb-init \
    curl \
    ca-certificates \
    && rm -rf /var/cache/apk/* /tmp/* /var/tmp/*

# Set working directory
WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S sentrytemp -u 1001 -G nodejs

# Copy production dependencies
COPY --from=deps --chown=sentrytemp:nodejs /app/backend/node_modules ./backend/node_modules

# Copy built applications
COPY --from=builder --chown=sentrytemp:nodejs /app/backend/dist ./backend/dist
COPY --from=builder --chown=sentrytemp:nodejs /app/frontend/build ./frontend/build

# Copy necessary configuration files
COPY --chown=sentrytemp:nodejs backend/package.json ./backend/
COPY --chown=sentrytemp:nodejs package.json ./
COPY --chown=sentrytemp:nodejs database/ ./database/

# Create required directories with proper permissions
RUN mkdir -p /app/logs /app/uploads /app/temp && \
    chown -R sentrytemp:nodejs /app/logs /app/uploads /app/temp

# Install serve for frontend static files
RUN npm install -g serve@14.2.3 && npm cache clean --force

# Set production environment variables
ENV NODE_ENV=production
ENV PORT=5003
ENV HOST=0.0.0.0
ENV FRONTEND_PORT=3000

# Expose ports
EXPOSE 5003 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5003/health || exit 1

# Security: Switch to non-root user
USER sentrytemp

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]

# Start script that runs both backend and frontend
CMD ["sh", "-c", "cd backend && node dist/server.js & cd ../frontend && serve -s build -l 3000 & wait"]
