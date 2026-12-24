# Builds the pages, then serves them with Caddy on 8080. `shipo up`, or a push, needs nothing else.
FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM caddy:2-alpine
COPY --from=build /app/Caddyfile /app/csp.caddy /etc/caddy/
COPY --from=build /app/dist /srv
EXPOSE 8080
