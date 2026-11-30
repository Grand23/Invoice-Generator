FROM node:22-alpine AS build

RUN apk add --no-cache openssl
WORKDIR /workspace

COPY server/package*.json ./server/
RUN cd server && npm ci

COPY server ./server
COPY shared ./shared
RUN cd server && DATABASE_URL=postgresql://build:build@localhost:5432/build npm run build && npm prune --omit=dev

FROM node:22-alpine

RUN apk add --no-cache openssl
ENV NODE_ENV=production
WORKDIR /app

COPY server/package.json ./package.json
COPY server/prisma ./prisma
COPY server/prisma.config.ts ./prisma.config.ts
COPY --from=build /workspace/server/node_modules ./node_modules
COPY --from=build /workspace/server/dist ./dist

USER node
EXPOSE 5000
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
