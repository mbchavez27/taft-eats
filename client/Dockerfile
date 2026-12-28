FROM node:24-alpine AS base
WORKDIR /app
# Copied before the code, so packages only install again when they change.
COPY package.json package-lock.json ./

FROM base AS build
RUN npm ci
COPY . .
RUN npm run build

FROM base AS production-packages
RUN npm ci --omit=dev

FROM base
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=production-packages /app/node_modules ./node_modules
COPY --from=build /app/build ./build
# Without this, the site would run as root.
USER node
EXPOSE 3000
# Not through npm, so the site gets the signal to stop.
CMD ["node_modules/.bin/react-router-serve", "./build/server/index.js"]
