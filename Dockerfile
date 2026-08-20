# syntax=docker/dockerfile:1
#
# Same image for local and dev/prod — env-selected config, not build-time branching.
# Container Apps pulls linux/amd64 only: pass --platform linux/amd64 when building
# on ARM hardware. sharp ships prebuilt binaries for linux-x64 glibc, so node:*-slim
# (Debian-based, not Alpine) needs no extra native-dep apt packages here.

FROM node:22-slim AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm install --omit=dev

FROM base AS build
COPY package.json package-lock.json* ./
RUN npm install
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM base AS runtime
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
CMD ["node", "dist/index.js"]
