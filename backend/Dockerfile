# syntax=docker/dockerfile:1.7
#
# Multi-stage backend image.
#
#   base  → pnpm-enabled Node 20 Alpine
#   deps  → cached layer with all dependencies installed
#   dev   → bind-mounted source + tsx watch for hot reload
#   build → compiles TypeScript to dist/
#   prod  → minimal runtime, no devDependencies
#
# Target the stage you want at build time:
#   docker build --target dev  -t sws-backend:dev .
#   docker build --target prod -t sws-backend:prod .

FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
WORKDIR /app

# ---------- deps -----------------------------------------------------------
# Separate stage so a code-only change doesn't bust the install cache.
# .npmrc is required here — it pins node-linker=hoisted, which avoids the
# pnpm .pnpm/ symlink farm that breaks tsx's resolver for packages with
# relative requires (iconv-lite, etc.).
FROM base AS deps
COPY package.json .npmrc ./
RUN pnpm install --ignore-workspace

# ---------- dev ------------------------------------------------------------
# Source is bind-mounted from the host at runtime (see docker-compose.yml).
# CHOKIDAR_USEPOLLING ensures file watching works on macOS / Windows where
# native fs events don't propagate through the Docker VM reliably.
FROM deps AS dev
ENV CHOKIDAR_USEPOLLING=1
EXPOSE 4000
CMD ["pnpm", "dev"]

# ---------- build ----------------------------------------------------------
FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
RUN pnpm build

# ---------- prod -----------------------------------------------------------
FROM node:20-alpine AS prod
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
WORKDIR /app
COPY package.json .npmrc ./
RUN pnpm install --ignore-workspace --prod
COPY --from=build /app/dist ./dist
ENV NODE_ENV=production
EXPOSE 4000
USER node
CMD ["node", "dist/server.js"]
