FROM node:22-slim AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci


FROM node:22-slim AS runner

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

COPY --chown=node:node . .

RUN chown -R node:node /app

USER node

CMD ["npm", "test"]