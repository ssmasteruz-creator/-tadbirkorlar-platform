// Генератор демонстрационных данных: синтетические субъекты по регионам,
// секторам и датам за последние 12 месяцев. Запуск: npm run seed:demo
import { randomInt } from 'node:crypto'
import { db, initDb } from './db.js'
import { diagnose } from './lib/ai-engine.js'
import {
  genTIN, genBankAccount, genStatCode, genCertNumber, genEdsSerial, genEnterpriseName
} from './lib/id-gen.js'

const COUNT = Number(process.argv[2]) || 420
const DEMO_PREFIX = '99' // ПИНФЛ демо-пользователей начинается с 99 — чтобы можно было очистить

// Веса приближены к реальному распределению: столица и крупные области — больше.
const REGIONS = [
  ['Toshkent', 22], ['Toshkent viloyati', 11], ['Samarqand', 10], ['Farg‘ona', 9],
  ['Andijon', 8], ['Namangan', 7], ['Qashqadaryo', 7], ['Buxoro', 6],
  ['Surxondaryo', 5], ['Xorazm', 4], ['Jizzax', 3], ['Navoiy', 3],
  ['Sirdaryo', 3], ['Qoraqalpog‘iston', 2]
]
const SECTORS = [
  ['retail', 24], ['services', 20], ['it', 14], ['food', 12],
  ['agro', 11], ['manufacturing', 8], ['construction', 7], ['export', 4]
]

const FIRST = ['Alisher', 'Dilshod', 'Sardor', 'Jasur', 'Bekzod', 'Aziz', 'Shoxrux', 'Umid',
  'Nodira', 'Gulnora', 'Zilola', 'Malika', 'Sevara', 'Kamola', 'Nilufar', 'Feruza']
const LAST = ['Karimov', 'Rahimov', 'Yusupov', 'Tursunov', 'Ergashev', 'Sobirov', 'Nazarov',
  'Qodirov', 'Islomov', 'Xolmatov', 'Sharipov', 'Abdullayev', 'Mirzayev', 'Saidov']

const IDEAS = {
  retail: ['Mahalliy oziq-ovqat do‘koni', 'Bolalar kiyimlari savdosi', 'Qurilish mollari do‘koni'],
  services: ['Avtomobil yuvish xizmati', 'Go‘zallik saloni', 'Kir yuvish xizmati'],
  it: ['Onlayn IT xizmatlari platformasi', 'Mobil ilova ishlab chiqish', 'Veb-saytlar yaratish studiyasi'],
  food: ['Milliy taomlar kafesi', 'Nonvoyxona va shirinliklar', 'Yetkazib berish xizmatli kafe'],
  agro: ['Issiqxonada sabzavot yetishtirish', 'Tomchilatib sug‘orish fermasi', 'Meva quritish sexi'],
  manufacturing: ['Mebel ishlab chiqarish sexi', 'Plastik idishlar ishlab chiqarish', 'To‘qimachilik sexi'],
  construction: ['Ta’mirlash-qurilish brigadasi', 'Beton buyumlar ishlab chiqarish', 'Uy loyihalash byurosi'],
  export: ['Quritilgan mevalarni eksport qilish', 'To‘qimachilik mahsulotlari eksporti', 'Meva-sabzavot eksporti']
}

// Взвешенный выбор
function pick(weighted) {
  const total = weighted.reduce((s, [, w]) => s + w, 0)
  let r = randomInt(0, total)
  for (const [value, w] of weighted) {
    if (r < w) return value
    r -= w
  }
  return weighted[0][0]
}
const one = (arr) => arr[randomInt(0, arr.length)]

// Дата за последние 12 месяцев; в последние месяцы плотность выше (рост).
function randomDate() {
  const now = Date.now()
  const daysBack = Math.floor(Math.pow(randomInt(0, 1000) / 1000, 1.6) * 365)
  const d = new Date(now - daysBack * 86400000)
  d.setHours(randomInt(8, 19), randomInt(0, 60), randomInt(0, 60), 0)
  return d
}
const fmt = (d) => d.toISOString().slice(0, 19).replace('T', ' ')

function clearDemo() {
  const users = db.prepare(`SELECT id FROM users WHERE pinfl LIKE '${DEMO_PREFIX}%'`).all()
  if (!users.length) return 0
  // Каскады настроены (ON DELETE CASCADE), достаточно удалить пользователей.
  db.prepare(`DELETE FROM users WHERE pinfl LIKE '${DEMO_PREFIX}%'`).run()
  return users.length
}

function seedDemo(count) {
  const insUser = db.prepare(
    `INSERT INTO users (pinfl, full_name, role, created_at) VALUES (?, ?, 'entrepreneur', ?)`)
  const insApp = db.prepare(
    `INSERT INTO applications (user_id, status, business_idea, region, sector, created_at)
     VALUES (?, 'registered', ?, ?, ?, ?)`)
  const insReport = db.prepare(
    `INSERT INTO ai_reports (application_id, market_score, risk_level, recommended_model, created_at)
     VALUES (?, ?, ?, ?, ?)`)
  const insProgress = db.prepare(
    `INSERT INTO training_progress (application_id, modules_done, test_score, passed, updated_at)
     VALUES (?, 20, ?, 1, ?)`)
  const insCert = db.prepare(
    `INSERT INTO certificates (application_id, number, qr_payload, issued_at) VALUES (?, ?, ?, ?)`)
  const insEnt = db.prepare(
    `INSERT INTO enterprises (application_id, name, tin, bank_account, stat_code, eds_serial, region, sector, registered_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const insSvc = db.prepare(
    `INSERT INTO services (enterprise_id, type, status, updated_at) VALUES (?, ?, ?, ?)`)
  const insRating = db.prepare(
    `INSERT OR IGNORE INTO ratings (enterprise_id, service_type, stars, created_at) VALUES (?, ?, ?, ?)`)

  const SERVICE_TYPES = ['gas', 'electricity', 'water', 'sewage', 'cadastre',
    'license', 'subsidy', 'credit', 'export', 'program']

  db.exec('BEGIN')
  let made = 0
  for (let i = 0; i < count; i++) {
    const region = pick(REGIONS)
    const sector = pick(SECTORS)
    const idea = one(IDEAS[sector] || IDEAS.services)
    const name = `${one(FIRST)} ${one(LAST)}`
    const pinfl = DEMO_PREFIX + String(100000000000 + i).slice(0, 12)

    const created = randomDate()
    // Регистрация в тот же день (ключевой тезис: 1 день)
    const registered = new Date(created.getTime() + randomInt(20, 600) * 60000)

    const uid = Number(insUser.run(pinfl, name, fmt(created)).lastInsertRowid)
    const appId = Number(insApp.run(uid, idea, region, sector, fmt(created)).lastInsertRowid)

    const rep = diagnose(idea, sector)
    insReport.run(appId, rep.market_score, rep.risk_level, JSON.stringify(rep.recommended_model), fmt(created))
    insProgress.run(appId, randomInt(60, 101), fmt(created))

    const certNo = genCertNumber(created.getFullYear())
    insCert.run(appId, certNo, JSON.stringify({ number: certNo, name, pinfl }), fmt(created))

    const entId = Number(insEnt.run(
      appId, genEnterpriseName(sector), genTIN(), genBankAccount(),
      genStatCode(region, sector), genEdsSerial(), region, sector, fmt(registered)
    ).lastInsertRowid)

    // Базовые услуги подключены всем; необязательные — части субъектов.
    for (const t of SERVICE_TYPES) {
      const optional = ['subsidy', 'credit', 'export', 'license'].includes(t)
      const status = optional ? (randomInt(0, 100) < 45 ? 'connected' : 'pending') : 'connected'
      insSvc.run(entId, t, status, fmt(registered))
      // Часть подключённых услуг оценена (высокие оценки — как у ASAN ~100%).
      if (status === 'connected' && randomInt(0, 100) < 55) {
        const stars = randomInt(0, 100) < 82 ? randomInt(4, 6) : randomInt(2, 4) // в основном 4–5
        insRating.run(entId, t, stars, fmt(registered))
      }
    }
    made++
  }
  db.exec('COMMIT')
  return made
}

initDb()
const removed = clearDemo()
if (removed) console.log(`[seed] удалено прежних демо-пользователей: ${removed}`)
const made = seedDemo(COUNT)
const stats = db.prepare('SELECT COUNT(*) AS n FROM enterprises').get().n
const svc = db.prepare("SELECT SUM(status='connected') AS c, COUNT(*) AS t FROM services").get()
console.log(`[seed] создано субъектов: ${made} · всего в базе: ${stats}`)
console.log(`[seed] услуг подключено: ${svc.c}/${svc.t}`)
