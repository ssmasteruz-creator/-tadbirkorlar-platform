import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, requireRole } from '../auth.js'

const router = Router()
router.use(requireAuth, requireRole('gov', 'operator'))

// 13 ведомств и организаций из таклифа.
const AGENCIES = [
  { code: 'justice', name: { uz: 'Adliya vazirligi', ru: 'Министерство юстиции' }, action: { uz: 'yuridik shaxs ro‘yxati', ru: 'регистрация юрлица' } },
  { code: 'tax', name: { uz: 'Soliq qo‘mitasi', ru: 'Налоговый комитет' }, action: { uz: 'STIR berildi', ru: 'выдан ИНН' } },
  { code: 'bank', name: { uz: 'Markaziy va tijorat banklari', ru: 'ЦБ и коммерческие банки' }, action: { uz: 'hisob raqami ochildi', ru: 'открыт счёт' } },
  { code: 'stat', name: { uz: 'Statistika agentligi', ru: 'Агентство статистики' }, action: { uz: 'statistika kodi', ru: 'статкод присвоен' } },
  { code: 'employ', name: { uz: 'Kambag‘allikni qisqartirish va bandlik v.', ru: 'Минзанятости' }, action: { uz: 'bandlik ma’lumoti', ru: 'данные о занятости' } },
  { code: 'cadastre', name: { uz: 'Kadastr agentligi', ru: 'Агентство кадастра' }, action: { uz: 'yer/mulk ma’lumoti', ru: 'данные кадастра' } },
  { code: 'chamber', name: { uz: 'Savdo-sanoat palatasi', ru: 'Торгово-промышленная палата' }, action: { uz: 'sertifikat berildi', ru: 'выдан сертификат' } },
  { code: 'invest', name: { uz: 'Investitsiyalar va savdo v.', ru: 'Мининвестиций и торговли' }, action: { uz: 'eksport ma’lumoti', ru: 'данные по экспорту' } },
  { code: 'gas', name: { uz: 'Gaz ta’minoti', ru: 'Газоснабжение' }, action: { uz: 'gaz ulandi', ru: 'газ подключён' } },
  { code: 'power', name: { uz: 'Elektr ta’minoti', ru: 'Электроснабжение' }, action: { uz: 'elektr ulandi', ru: 'электричество подключено' } },
  { code: 'water', name: { uz: 'Suv ta’minoti', ru: 'Водоснабжение' }, action: { uz: 'suv ulandi', ru: 'вода подключена' } },
  { code: 'sewage', name: { uz: 'Oqova suv xizmati', ru: 'Служба канализации' }, action: { uz: 'oqova ulandi', ru: 'канализация подключена' } },
  { code: 'license', name: { uz: 'Litsenziyalovchi tarmoq vazirliklari', ru: 'Лицензирующие ведомства' }, action: { uz: 'litsenziya tekshiruvi', ru: 'проверка лицензии' } }
]

// Псевдослучайно, но стабильно в пределах часа (чтобы монитор «жил», но не мигал).
function seeded(str) {
  let h = 2166136261
  const salt = str + Math.floor(Date.now() / 3600000)
  for (let i = 0; i < salt.length; i++) { h ^= salt.charCodeAt(i); h = Math.imul(h, 16777619) }
  return (Math.abs(h) % 1000) / 1000
}

// GET /api/agencies — статус интеграций + сводка обмена.
router.get('/', (req, res) => {
  const totalEnt = db.prepare('SELECT COUNT(*) AS n FROM enterprises').get().n
  const connected = db.prepare("SELECT COUNT(*) AS n FROM services WHERE status='connected'").get().n

  const agencies = AGENCIES.map((a) => {
    const r = seeded(a.code)
    const degraded = r > 0.92
    return {
      code: a.code,
      name: a.name,
      status: degraded ? 'degraded' : 'online',
      responseMs: Math.round(40 + r * (degraded ? 900 : 260)),
      requestsToday: Math.round((totalEnt * (0.5 + r)) + 10),
      queue: degraded ? Math.round(3 + r * 20) : Math.round(r * 3),
      uptime: (99.0 + r * 0.99).toFixed(2)
    }
  })

  // Лента обмена — из последних зарегистрированных субъектов.
  const recent = db.prepare(`
    SELECT e.name, e.region, e.registered_at, a.sector
    FROM enterprises e JOIN applications a ON a.id = e.application_id
    ORDER BY e.registered_at DESC LIMIT 12
  `).all()
  const events = []
  for (const e of recent) {
    // 2–3 события обмена на каждый субъект
    const picks = [AGENCIES[0], AGENCIES[1], AGENCIES[2], AGENCIES[3], AGENCIES[6]]
    for (const ag of picks) {
      events.push({
        agency: ag.name,
        action: ag.action,
        target: e.name,
        region: e.region,
        at: e.registered_at
      })
    }
  }

  const online = agencies.filter((a) => a.status === 'online').length

  // Если вошёл представитель конкретного ведомства — помечаем «своё» и его ставим первым.
  const you = req.user.agency || null
  let orderedAgencies = agencies
  let feed = events
  if (you) {
    orderedAgencies = [...agencies].sort((a, b) => (a.code === you ? -1 : b.code === you ? 1 : 0))
    const mine = AGENCIES.find((a) => a.code === you)
    if (mine) {
      const filtered = events.filter((e) => JSON.stringify(e.agency) === JSON.stringify(mine.name))
      if (filtered.length) feed = filtered
    }
  }

  res.json({
    you,
    summary: {
      total: agencies.length,
      online,
      exchangesToday: agencies.reduce((s, a) => s + a.requestsToday, 0),
      autoShare: 100,
      connectedServices: connected
    },
    agencies: orderedAgencies,
    events: feed.slice(0, 20)
  })
})

export default router
