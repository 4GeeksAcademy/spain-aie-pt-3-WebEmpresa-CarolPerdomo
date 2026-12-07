# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files for website and backoffice
COPY uis/website/package*.json ./website/
COPY uis/backoffice/package*.json ./backoffice/

# Install dependencies
RUN cd website && npm ci && cd /app && \
    cd backoffice && npm ci

# Copy source code
COPY uis/website ./website
COPY uis/backoffice ./backoffice

# Build both apps
RUN cd website && npm run build && cd /app && \
    cd backoffice && npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy built apps and node_modules from builder
COPY --from=builder /app/website ./website
COPY --from=builder /app/backoffice ./backoffice
COPY --from=builder /app/website/node_modules ./website/node_modules
COPY --from=builder /app/backoffice/node_modules ./backoffice/node_modules

# Expose ports
EXPOSE 3000 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Entry point
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "/app/start-services.js"]
