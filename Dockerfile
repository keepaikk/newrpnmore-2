# Stage 1: Build frontend
FROM node:20-slim AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve with Node.js backend
FROM node:20-slim

# Force cache bust on every deploy — change this comment to rebuild
# v20250722-1

WORKDIR /app

# Install OpenSSL for Prisma and Doppler from its signed Debian repository.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates curl gnupg && \
    curl -fsSL --retry 3 --tlsv1.2 --proto '=https' \
      https://packages.doppler.com/public/cli/gpg.DE2A7741A397C129.key -o /tmp/doppler.asc && \
    gpg --batch --dearmor -o /usr/share/keyrings/doppler-archive-keyring.gpg /tmp/doppler.asc && \
    echo 'deb [signed-by=/usr/share/keyrings/doppler-archive-keyring.gpg] https://packages.doppler.com/public/cli/deb/debian any-version main' > /etc/apt/sources.list.d/doppler-cli.list && \
    apt-get update && apt-get install -y --no-install-recommends doppler && \
    rm -rf /tmp/doppler.asc /var/lib/apt/lists/*

# Copy backend package files and install dependencies cleanly
COPY backend/package*.json ./backend/
RUN cd backend && npm ci

# Copy backend source (schema.prisma must be present before generate)
COPY backend/ ./backend/

# Generate Prisma Client explicitly using the local binary
RUN cd backend && \
    ./node_modules/.bin/prisma generate --schema=prisma/schema.prisma && \
    ls -la node_modules/.prisma/client/

# Copy built frontend assets from stage 1
COPY --from=builder /app/dist ./dist

# Copy public assets (images)
COPY public/ ./public/

# Copy entrypoint script
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENV NODE_ENV=production
EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "backend/src/server.js"]
