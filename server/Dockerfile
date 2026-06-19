# Backend (Express + Prisma) container
FROM node:22-alpine

# Prisma needs OpenSSL at runtime
RUN apk add --no-cache openssl

WORKDIR /app

# Install dependencies (cached layer)
COPY package.json package-lock.json ./
COPY server/prisma ./server/prisma
RUN npm ci

# Copy source
COPY server ./server
COPY tsconfig.json ./

# Generate Prisma client
RUN npx prisma generate --schema server/prisma/schema.prisma

ENV NODE_ENV=production
ENV PORT=4000
EXPOSE 4000

# Push schema to the database, then start the API.
CMD ["sh", "-c", "npx prisma db push --schema server/prisma/schema.prisma --accept-data-loss && npx tsx server/src/server.ts"]
