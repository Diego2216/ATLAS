FROM node:22-bookworm-slim
WORKDIR /app
COPY --chown=node:node core/store.mjs core/readiness.mjs core/technical-service-state.mjs core/server.mjs core/admin.mjs core/setup.mjs core/backup.mjs core/login.mjs core/login.html core/progress.html core/progress.js core/login-client.js core/terminal.html core/mobile.html core/mobile-client.js core/mobile-status.mjs core/mobile-history.mjs core/public-collector-control.mjs core/public-collector-control-file.mjs core/mobile-recovery.mjs core/mobile-manifest.webmanifest core/mobile-icon.svg core/mobile-sw.js ./core/
COPY --chown=node:node src/ ./src/
RUN mkdir -p /data && chown node:node /data
USER node
ENV HOST=0.0.0.0 PORT=8080 ATLAS_DATA_DIR=/data ATLAS_RETENTION_DAYS=7
EXPOSE 8080
VOLUME ["/data"]
CMD ["node","--experimental-sqlite","core/server.mjs"]