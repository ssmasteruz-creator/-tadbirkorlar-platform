# BUILD SPEC — Единая цифровая платформа предпринимательства (прототип)

> Рабочее техзадание для разработки. Полноценный full-stack прототип, демонстрирующий ключевые сценарии таклифа: 6-этапная регистрация предпринимателя, AI-диагностика (mock), автоуслуги, личный кабинет, дашборд. Двуязычный интерфейс (UZ latin / RU).

---

## 1. Стек и архитектура

- **Backend:** Node.js + Express, ES modules.
- **БД:** SQLite (файл `data/app.db`) через встроенный `node:sqlite` (`DatabaseSync`) — без нативной компиляции, работает на Node 22.5+/24. Схема создаётся миграцией при старте + сидинг.
- **Frontend:** React + Vite + React Router, TailwindCSS. i18n через простой контекст (`uz`/`ru`).
- **Auth:** упрощённо — вход по «OneID» (mock): ПИНФЛ + имя → JWT в httpOnly cookie. Роли: `citizen`, `entrepreneur`, `gov`, `operator`.
- **AI-сервисы:** заглушки (детерминированная логика по правилам + рандом), интерфейс готов под замену на реальную LLM.

### Структура репозитория
```
/server
  index.js            # запуск express, статика фронта в prod
  db.js               # инициализация SQLite, миграции, сидинг
  auth.js             # JWT, middleware requireAuth/requireRole
  /routes
    auth.js           # /api/auth/login, /me, /logout
    registration.js   # 6-этапный флоу
    ai.js             # диагностика, скоринг, рекомендации (mock)
    services.js       # автоуслуги предпринимателя
    dashboard.js      # агрегаты KPI
    training.js       # модули обучения, тест, сертификат
  /lib
    ai-engine.js      # правила mock-AI
    id-gen.js         # генерация ИНН(СТИР), счёта, стат.кода, № сертификата
/client
  index.html
  /src
    main.jsx, App.jsx, router.jsx
    i18n.js           # словари uz/ru + хук useT()
    api.js            # fetch-обёртка
    /pages            # Landing, Login, Register(Wizard), Cabinet, Services, Dashboard, Certificate
    /components       # Layout, LangSwitch, Stepper, ServiceCard, KpiCard, ChatBot
/data                 # app.db (gitignore)
package.json          # workspaces или concurrently: dev = server+client
README.md
```

---

## 2. Модель данных (SQLite)

- **users**: `id, pinfl, full_name, role, created_at`.
- **applications** (заявка на регистрацию): `id, user_id, status(draft|ai_done|training|tested|certified|registered), business_idea, region, sector, created_at`.
- **ai_reports**: `id, application_id, market_score, risk_level, recommended_model(json), created_at`.
- **training_progress**: `id, application_id, modules_done(int), test_score, passed(bool)`.
- **certificates**: `id, application_id, number, qr_payload, issued_at`.
- **enterprises** (зарегистрированный субъект): `id, application_id, name, tin(СТИР), bank_account, stat_code, eds_serial, registered_at`.
- **services** (автоуслуги): `id, enterprise_id, type(gas|electricity|water|sewage|cadastre|license|subsidy|credit|export|program), status(pending|connected), meta(json), updated_at`.
- **modules** (справочник обучения): `id, code, title_uz, title_ru, hours`. Сид: 20 модулей из таклифа (солиқ, бухгалтерия, молиявий саводхонлик, рақамли хизматлар, маркетинг, экспорт, меҳнат қонунчилиги, бизнес-режа и т.д.).

---

## 3. Backend API

### Auth
- `POST /api/auth/login` `{pinfl, full_name}` → cookie JWT, `{user}`.
- `GET /api/auth/me` → текущий пользователь.
- `POST /api/auth/logout`.

### Регистрация (6 этапов)
- `POST /api/registration` — создать заявку (этап 1). Тело: `{business_idea, region, sector}`.
- `POST /api/registration/:id/ai` — этап 2: запустить AI-диагностику → создаёт `ai_reports`.
- `GET  /api/registration/:id/training` — этап 3: список модулей + прогресс.
- `POST /api/registration/:id/training/complete` — отметить прохождение модулей.
- `POST /api/registration/:id/test` — этап 4: принять ответы теста → `test_score`, `passed`.
- `POST /api/registration/:id/certificate` — этап 5: выдать сертификат (если passed) → номер + QR.
- `POST /api/registration/:id/register` — этап 6: автоматически создать `enterprises` (ИНН, счёт, стат.код, ЭЦП) **и** веером создать записи `services` в статусе pending→connected.
- `GET  /api/registration/:id` — состояние заявки (для степпера).

### AI (mock)
- `POST /api/ai/diagnose` `{business_idea, sector}` → `{market_score, risk_level, recommended_model}`.
- `POST /api/ai/chat` `{message}` → ответ бизнес-консультанта (правила + шаблоны).
- `GET  /api/ai/scoring/:enterpriseId` → кредитный скоринг, индекс риска, рейтинг.

### Услуги и дашборд
- `GET  /api/services/:enterpriseId` — карточки автоуслуг.
- `GET  /api/dashboard` — агрегаты: число субъектов, по секторам/регионам, подключённые услуги, средний срок регистрации, рейтинги. (только `gov`/`operator`).

Ошибки — единый формат `{error: {code, message_uz, message_ru}}`.

---

## 4. Frontend — страницы

1. **Landing** — герой в стиле инфографики (10 блоков-ценностей), кнопка «Начать / Boshlash», переключатель языка.
2. **Login** — mock OneID (ПИНФЛ + ФИО).
3. **Register (Wizard)** — степпер из 6 шагов:
   - Шаг 1: форма бизнес-идеи (идея, регион, сектор).
   - Шаг 2: AI-диагностика — карточки: рыночный балл, уровень риска, рекомендованная бизнес-модель.
   - Шаг 3: обучение — список модулей с чекбоксами/прогрессом.
   - Шаг 4: тест — 5–8 вопросов, авто-оценка.
   - Шаг 5: сертификат — карточка с QR-кодом (генерация на клиенте).
   - Шаг 6: регистрация — анимация автогенерации: ИНН, счёт, стат.код, ЭЦП, реестр → редирект в кабинет.
4. **Cabinet (личный кабинет предпринимателя)** — реквизиты субъекта, статусы автоуслуг, AI-скоринг/рейтинг, чат-бот.
5. **Services** — сетка карточек автоуслуг (газ/электро/вода/… /субсидии/кредит/экспорт) со статусами.
6. **Dashboard (gov/operator)** — KPI-карточки + простые графики (по секторам, регионам, динамика). Данные из `/api/dashboard`.
7. **ChatBot** — плавающий AI-консультант (использует `/api/ai/chat`).

### UI-требования
- Двуязычность: переключатель UZ/RU в шапке, все тексты через `useT()`; язык в localStorage.
- Стиль: сине-белая гамма как в инфографике таклифа, чистые карточки, адаптивность (mobile-first).
- Компоненты: `Stepper`, `KpiCard`, `ServiceCard`, `LangSwitch`, `Layout` (шапка+навигация по роли).

---

## 5. Логика mock-AI (lib/ai-engine.js)

- `diagnose(idea, sector)`: `market_score` = хэш-детерминированное число 55–95; `risk_level` (low/medium/high) по ключевым словам в идее и сектору; `recommended_model` = шаблон (форма собственности, налоговый режим, стартовые шаги) по сектору.
- `scoring(enterprise)`: балл на основе числа подключённых услуг, «возраста» субъекта; рейтинг A–D.
- `chat(message)`: интент по ключевым словам (налоги / кредит / экспорт / регистрация) → шаблонный ответ на текущем языке.

Всё детерминированно и без внешних вызовов — легко заменить на реальный LLM позже.

---

## 6. Генераторы (lib/id-gen.js)
- ИНН/СТИР — 9 цифр; банковский счёт — 20 цифр; стат.код — по региону/сектору; № сертификата — `CERT-YYYY-NNNNN`; серийник ЭЦП — hex. Значения — синтетические (демо), помечены как non-production.

---

## 7. Запуск и приёмка

- `npm install` в корне; `npm run dev` — параллельно поднимает API (`:3001`) и Vite (`:5173`) с прокси `/api`.
- `npm run build` + `npm start` — прод-режим, Express отдаёт собранный фронт.
- **Критерии готовности прототипа:**
  1. Проходится весь сценарий регистрации от заявки до кабинета за один сеанс.
  2. После этапа 6 автоматически созданы субъект и все автоуслуги.
  3. Дашборд показывает агрегаты по созданным субъектам.
  4. Полное переключение UZ/RU без перезагрузки.
  5. Чат-бот отвечает на базовые вопросы.

---

## 8. Порядок реализации (для меня)
1. Каркас проекта, package.json, конфиг Vite+Tailwind, concurrently.
2. `db.js`: схема + сид модулей.
3. Auth (mock OneID + JWT).
4. Registration routes + ai-engine + id-gen.
5. Services + dashboard.
6. Frontend: Layout, i18n, роутер, Landing, Login.
7. Wizard (6 шагов) + Cabinet + Services + Dashboard + ChatBot.
8. Прогон сценария, фиксы, README.

> Продукт — демонстрационный прототип; данные синтетические, интеграции с реальными госорганами заменены заглушками с готовыми интерфейсами под последующую подстановку.
