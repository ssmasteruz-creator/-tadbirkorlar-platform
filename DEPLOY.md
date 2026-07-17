# Деплой платформы

Приложение — **full-stack**: Node.js (Express) + встроенный `node:sqlite` + собранный React-фронт.
Сервер в проде отдаёт и API, и фронтенд с одного порта (`npm start`).

> ⚠️ Важно: обычный Netlify/Vercel-static **не подойдёт** — нужен хостинг, запускающий Node-сервер
> (Render, Railway, Fly.io, VPS с Docker). Требуется **Node ≥ 22.5** (для `node:sqlite`); в конфигах указан 24.

---

## Вариант A — Render (рекомендуется, бесплатно, из Git)

1. Залейте проект в репозиторий GitHub/GitLab.
2. На https://render.com → **New → Blueprint** → выберите репозиторий.
3. Render прочитает [`render.yaml`](render.yaml) и создаст web-сервис:
   - build: `npm install --include=dev && npm run build`
   - start: `npm start`
   - Node 24, `JWT_SECRET` генерируется автоматически.
4. Через ~2–3 минуты будет URL вида `https://tadbirkorlar-platform.onrender.com`.

Без blueprint (вручную): New → **Web Service** → Node → те же build/start команды, добавьте env
`NODE_VERSION=24.13.0`, `NODE_ENV=production`, `JWT_SECRET=<любая строка>`.

---

## Вариант B — Railway

1. https://railway.app → New Project → Deploy from GitHub repo.
2. Build: `npm install && npm run build` · Start: `npm start`.
3. Variables: `NODE_ENV=production`, `JWT_SECRET=...`, Node 24 (через `.node-version`, он уже есть).
4. Railway выдаст публичный домен.

---

## Вариант C — Docker (любой VPS / Fly.io)

В проекте есть [`Dockerfile`](Dockerfile) (multi-stage: сборка → лёгкий рантайм).

```bash
docker build -t tadbirkorlar .
docker run -p 3001:3001 -e JWT_SECRET=change-me tadbirkorlar
# приложение на http://localhost:3001
```

Fly.io:
```bash
fly launch --no-deploy   # создаст fly.toml, internal_port = 3001
fly secrets set JWT_SECRET=change-me
fly deploy
```

---

## Переменные окружения

| Переменная | Назначение | По умолчанию |
|---|---|---|
| `PORT` | порт сервера | 3001 |
| `NODE_ENV` | режим (в проде `production` → отдаёт `dist`) | development |
| `JWT_SECRET` | секрет для подписи JWT | dev-значение (обязательно задать в проде!) |
| `DB_PATH` | путь к файлу SQLite | `./data/app.db` |

---

## О хранении данных (важно)

`node:sqlite` пишет в файл `data/app.db`. На бесплатных тарифах Render/Railway/Fly файловая система
**эфемерна** — при перезапуске/редеплое база пересоздаётся. Справочники (20 модулей, демо-пользователи)
восстанавливаются автоматически, но зарегистрированные в демо субъекты будут сброшены.

Для сохранности данных:
- подключить **постоянный диск** (Render Disk / Railway Volume / Fly Volume), смонтировать в `/app/data`
  и задать `DB_PATH=/app/data/app.db`; **или**
- перейти на PostgreSQL (см. `ROADMAP_TZ.md`, п. 3.1) — рекомендуется для боевой эксплуатации.

---

## Проверка после деплоя

- `https://<домен>/` — открывается лендинг
- `https://<домен>/api/health` — `{"status":"ok"}`
- вход демо-аккаунтом (кнопки citizen/operator/gov на странице входа)
