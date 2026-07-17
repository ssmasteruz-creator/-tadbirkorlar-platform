# --- Стадия сборки: ставим все зависимости и собираем фронтенд ---
FROM node:24-alpine AS build
WORKDIR /app
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# --- Стадия запуска: только прод-зависимости + собранный фронт ---
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY package*.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY --from=build /app/dist ./dist
# Каталог для файла SQLite
RUN mkdir -p /app/data
EXPOSE 3001
CMD ["node", "server/index.js"]
