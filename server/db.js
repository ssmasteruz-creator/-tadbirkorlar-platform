import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// DB_PATH позволяет положить базу на постоянный диск хостинга (Render/Fly).
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'app.db')

// Гарантируем наличие каталога именно для выбранного файла БД.
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })

export const db = new DatabaseSync(DB_PATH)
db.exec('PRAGMA journal_mode = WAL;')
db.exec('PRAGMA foreign_keys = ON;')

// ---------------------------------------------------------------------------
// Схема (создаётся один раз, идемпотентно)
// ---------------------------------------------------------------------------
function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      pinfl       TEXT UNIQUE NOT NULL,
      full_name   TEXT NOT NULL,
      role        TEXT NOT NULL DEFAULT 'citizen'
                    CHECK (role IN ('citizen','entrepreneur','gov','operator')),
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS applications (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status        TEXT NOT NULL DEFAULT 'draft'
                      CHECK (status IN ('draft','ai_done','training','tested','certified','registered')),
      business_idea TEXT,
      region        TEXT,
      sector        TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_reports (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id    INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      market_score      INTEGER,
      risk_level        TEXT CHECK (risk_level IN ('low','medium','high')),
      recommended_model TEXT,           -- JSON
      created_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS training_progress (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      modules_done   INTEGER NOT NULL DEFAULT 0,
      test_score     INTEGER,
      passed         INTEGER NOT NULL DEFAULT 0,   -- 0/1
      updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      number         TEXT UNIQUE NOT NULL,
      qr_payload     TEXT NOT NULL,
      issued_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enterprises (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      name           TEXT NOT NULL,
      tin            TEXT UNIQUE NOT NULL,      -- ИНН / СТИР
      bank_account   TEXT NOT NULL,
      stat_code      TEXT NOT NULL,
      eds_serial     TEXT NOT NULL,             -- ЭЦП
      region         TEXT,
      sector         TEXT,
      registered_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      enterprise_id INTEGER NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
      type          TEXT NOT NULL
                      CHECK (type IN ('gas','electricity','water','sewage','cadastre',
                                      'license','subsidy','credit','export','program')),
      status        TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','connected')),
      meta          TEXT,                       -- JSON
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS modules (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      code      TEXT UNIQUE NOT NULL,
      title_uz  TEXT NOT NULL,
      title_ru  TEXT NOT NULL,
      hours     REAL NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS calculations (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title      TEXT NOT NULL,
      inputs     TEXT NOT NULL,          -- JSON: initial, rate, cashflows, break-even
      results    TEXT NOT NULL,          -- JSON: npv, irr, pi, pp, dpp, roi, overall
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ratings (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      enterprise_id INTEGER NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
      service_type  TEXT NOT NULL,
      stars         INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
      comment       TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (enterprise_id, service_type)
    );

    CREATE INDEX IF NOT EXISTS idx_ratings_enterprise ON ratings(enterprise_id);
    CREATE INDEX IF NOT EXISTS idx_calculations_user ON calculations(user_id);
    CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);
    CREATE INDEX IF NOT EXISTS idx_services_enterprise ON services(enterprise_id);
    CREATE INDEX IF NOT EXISTS idx_enterprises_app ON enterprises(application_id);
  `)

  // Привязка пользователя-гоС к конкретному ведомству (код из agencies.js).
  try {
    db.exec('ALTER TABLE users ADD COLUMN agency TEXT')
  } catch {
    /* колонка уже есть */
  }
}

// ---------------------------------------------------------------------------
// Сидинг справочников (идемпотентный)
// ---------------------------------------------------------------------------
const MODULES = [
  ['M01', 'Soliq tizimi', 'Налоговая система', 1.5],
  ['M02', 'Buxgalteriya asoslari', 'Основы бухгалтерии', 1.5],
  ['M03', 'Moliyaviy savodxonlik', 'Финансовая грамотность', 1],
  ['M04', 'Biznes-reja tuzish', 'Составление бизнес-плана', 2],
  ['M05', 'Marketing va sotuv', 'Маркетинг и продажи', 1.5],
  ['M06', 'Raqamli xizmatlar', 'Цифровые услуги', 1],
  ['M07', 'Mehnat qonunchiligi', 'Трудовое законодательство', 1],
  ['M08', 'Eksport asoslari', 'Основы экспорта', 1.5],
  ['M09', 'Elektron hujjat almashinuvi', 'Электронный документооборот', 1],
  ['M10', 'Litsenziya va ruxsatnomalar', 'Лицензии и разрешения', 1],
  ['M11', 'Bank xizmatlari va kreditlar', 'Банковские услуги и кредиты', 1.5],
  ['M12', 'Investitsiya jalb qilish', 'Привлечение инвестиций', 1.5],
  ['M13', 'Soliq imtiyozlari', 'Налоговые льготы', 1],
  ['M14', 'Ijtimoiy tadbirkorlik', 'Социальное предпринимательство', 1],
  ['M15', 'Raqobat va bozor tahlili', 'Конкуренция и анализ рынка', 1.5],
  ['M16', 'Mijozlar bilan ishlash', 'Работа с клиентами', 1],
  ['M17', 'Loyiha boshqaruvi', 'Управление проектами', 1.5],
  ['M18', 'Intellektual mulk huquqi', 'Право интеллектуальной собственности', 1],
  ['M19', 'Kiberxavfsizlik asoslari', 'Основы кибербезопасности', 1],
  ['M20', 'Davlat dasturlari va subsidiyalar', 'Государственные программы и субсидии', 1.5]
]

// Демо-пользователи: [pinfl, ФИО, роль, ведомство|null]
const DEMO_USERS = [
  ['30112199010011', 'Alisher Karimov', 'citizen', null],
  ['30101198005015', 'Operator Aministratori', 'operator', null],
  ['30101199007022', 'Gov Nazoratchi', 'gov', null],
  ['30101199007033', 'Soliq qo‘mitasi vakili', 'gov', 'tax'],
  ['30101199007044', 'Adliya vazirligi vakili', 'gov', 'justice']
]

function seed() {
  const insModule = db.prepare(
    `INSERT OR IGNORE INTO modules (code, title_uz, title_ru, hours) VALUES (?, ?, ?, ?)`
  )
  for (const m of MODULES) insModule.run(...m)

  const insUser = db.prepare(
    `INSERT OR IGNORE INTO users (pinfl, full_name, role, agency) VALUES (?, ?, ?, ?)`
  )
  for (const u of DEMO_USERS) insUser.run(...u)
}

export function initDb() {
  migrate()
  seed()
  const modules = db.prepare('SELECT COUNT(*) AS n FROM modules').get().n
  const users = db.prepare('SELECT COUNT(*) AS n FROM users').get().n
  console.log(`[DB] готова: ${DB_PATH} · модулей=${modules} · пользователей=${users}`)
  return db
}
