FROM node:22-alpine

WORKDIR /app

COPY website/package.json website/package-lock.json ./website/
RUN npm ci --prefix /app/website

COPY backoffice/package.json backoffice/package-lock.json ./backoffice/
RUN npm ci --prefix /app/backoffice

COPY website ./website
COPY backoffice ./backoffice
COPY start.sh ./start.sh

# Next's native SWC binary expects the glibc loader on Alpine.
RUN apk add --no-cache libc6-compat

ENV HOSTNAME=0.0.0.0 \
    WATCHPACK_POLLING=true \
    NEXT_TELEMETRY_DISABLED=1

EXPOSE 3000 3001

CMD ["sh", "/app/start.sh"]
