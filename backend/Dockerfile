FROM node:24-alpine AS builder
RUN echo "DOCKERFILE_PROBE=develop-251195ad"
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY package*.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
ARG DATABASE_URL="postgresql://user:pass@localhost:5432/db"
RUN npm ci
COPY . .
RUN npm run build
RUN npm prune --omit=dev

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache libstdc++
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/package*.json ./
COPY --from=builder --chown=node:node /app/prisma ./prisma
COPY --from=builder --chown=node:node /app/prisma.config.ts ./
RUN mkdir -p /app/uploads/products && chown -R node:node /app/uploads
USER node
EXPOSE 3000
CMD ["node", "dist/src/server.js"]
