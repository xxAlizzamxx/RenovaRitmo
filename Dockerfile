FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY server.js ./
COPY scripts/invitados.js scripts/
COPY lib/ lib/
COPY public/ public/
COPY contract/trustless-testnet.json contract/
COPY demo/Ensayo-*.pdf demo/ensayo-*.html demo/ensayo-*.json demo/sello.json demo/audit.json demo/
USER node
EXPOSE 7860
ENV NODE_ENV=production
CMD ["node", "scripts/invitados.js"]
