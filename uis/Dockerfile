# Multi-stage Dockerfile for Next.js applications (website and backoffice)
FROM node:22-alpine AS dependencies

WORKDIR /app

# Copy package.json files for both applications
COPY uis/website/package.json ./website/package.json
COPY uis/backoffice/package.json ./backoffice/package.json

# Install dependencies for both applications
# Using npm install since individual apps may not have lockfiles
RUN cd website && npm install --omit=dev && cd .. && \
    cd backoffice && npm install --omit=dev && cd ..

# Final stage
FROM node:22-alpine

WORKDIR /app

# Install dumb-init to handle signals properly
RUN apk add --no-cache dumb-init

# Copy installed dependencies from dependencies stage
COPY --from=dependencies /app/website/node_modules ./website/node_modules
COPY --from=dependencies /app/backoffice/node_modules ./backoffice/node_modules

# Copy application source code
COPY uis/website ./website
COPY uis/backoffice ./backoffice

# Copy the startup script
COPY uis/start.sh /app/start.sh
RUN chmod +x /app/start.sh

# Expose ports for both applications
EXPOSE 3000 3001

# Use dumb-init to properly handle signals
ENTRYPOINT ["/sbin/dumb-init", "--"]

# Default command to run startup script
CMD ["/app/start.sh"]
