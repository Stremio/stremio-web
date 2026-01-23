# Stremio Web Premium
# Node 20 Alpine for running the static server
FROM node:20-alpine AS base

WORKDIR /var/www/stremio-web

# Meta
LABEL Description="Stremio Web Premium" Vendor="Smart Code OOD" Version="1.0.0"

# Setup server dependencies
FROM base AS server
RUN npm install express@4

# Final image
FROM base

COPY http_server.js /var/www/stremio-web/
COPY --from=server /var/www/stremio-web/node_modules /var/www/stremio-web/node_modules
# Copy pre-built artifacts from workflow
COPY ./build /var/www/stremio-web/build

EXPOSE 8080
CMD ["node", "http_server.js"]
