# syntax=docker/dockerfile:1
# Based on https://github.com/vercel/next.js/tree/canary/examples/with-docker

# Node 24 LTS still ships Corepack, which provides the Yarn version pinned in package.json
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS deps
COPY package.json yarn.lock .npmrc ./
# The registry token is a build secret: mounted for this instruction only, never stored in a layer.
# No dependency script may run while it is readable.
RUN --mount=type=cache,target=/usr/local/share/.cache/yarn \
    --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true \
    yarn install --frozen-lockfile --ignore-scripts

FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN yarn prisma generate && yarn build

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1
# generated/ is not copied: next build compiles the Prisma client into the server code that imports lib/prisma.ts
COPY --from=builder --chown=node:node /app/public ./public
# The server writes its prerender cache here
RUN mkdir .next && chown node:node .next
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
