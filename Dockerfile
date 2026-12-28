FROM node:22-alpine

# Patch Alpine's packages, and remove npm/corepack/yarn: the app has no dependencies,
# so they are unused at runtime and only add findings to the image scan.
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /opt/yarn-v* \
           /usr/local/bin/npm /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /usr/local/bin/yarn /usr/local/bin/yarnpkg \
           /root/.npm /tmp/*

WORKDIR /app
COPY version.txt server.js ./
COPY public ./public

ENV PORT=8080 \
    NODE_ENV=production

EXPOSE 8080
USER node

HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:${PORT}/health || exit 1

CMD ["node", "server.js"]
