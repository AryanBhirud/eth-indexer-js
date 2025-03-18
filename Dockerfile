FROM node:20-slim


WORKDIR /app


COPY package.json pnpm-lock.yaml ./


RUN npm install -g pnpm


RUN pnpm install --frozen-lockfile


COPY src ./src


EXPOSE 4000


CMD ["node", "src/index.js"]


