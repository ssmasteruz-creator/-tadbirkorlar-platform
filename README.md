# Единая цифровая платформа предпринимательства (прототип)

Демонстрационный прототип по мотивам таклифа «Ягона рақамли тадбиркорлик платформаси».
Full-stack: **Node.js + Express + SQLite** (backend) и **React + Vite + Tailwind** (frontend).
Двуязычный интерфейс (UZ latin / RU).

> ⚠️ Демо: данные синтетические, интеграции с госорганами — заглушки с готовыми интерфейсами.

## Требования
- Node.js 20+ (проверено на 24)
- npm 10+

## Установка и запуск (dev)
```bash
npm install
npm run dev
```
- API: http://localhost:3001
- Веб: http://localhost:5173 (проксирует `/api` на API)

## Прод-сборка
```bash
npm run build
npm start        # Express отдаёт собранный фронт из ./dist
```

## Структура
```
/server   — Express API, SQLite, mock-AI
/client   — React + Vite + Tailwind
/data     — файл базы SQLite (создаётся автоматически)
```

## Статус реализации
- [x] Этап 1 — каркас проекта (package.json, Vite+Tailwind, health-check API)
- [ ] Этап 2 — БД и сидинг
- [ ] Этап 3 — авторизация (mock OneID)
- [ ] Этап 4 — 6-этапная регистрация + mock-AI
- [ ] Этап 5 — автоуслуги + дашборд
- [ ] Этап 6 — фронтенд (Landing, Login, Wizard, кабинет, дашборд)

Полное техзадание — см. [BUILD_SPEC.md](BUILD_SPEC.md).
