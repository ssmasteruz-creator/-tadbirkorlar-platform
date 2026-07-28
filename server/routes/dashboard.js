import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, requireRole } from '../auth.js'
import { scoring } from '../lib/ai-engine.js'

const router = Router()
router.use(requireAuth, requireRole('gov', 'operator'))

// GET /api/dashboard — сводные KPI по всем субъектам (для gov/operator).
router.get('/', (req, res) => {
  const enterprises = db.prepare('SELECT * FROM enterprises').all()
  const totalEnterprises = enterprises.length
  const totalApplications = db.prepare('SELECT COUNT(*) AS n FROM applications').get().n
  const registeredApps = db.prepare("SELECT COUNT(*) AS n FROM applications WHERE status = 'registered'").get().n

  // Распределение по секторам и регионам.
  const bySector = db.prepare(
    'SELECT COALESCE(NULLIF(sector, \'\'), \'other\') AS key, COUNT(*) AS value FROM enterprises GROUP BY key ORDER BY value DESC'
  ).all()
  const byRegion = db.prepare(
    'SELECT COALESCE(NULLIF(region, \'\'), \'—\') AS key, COUNT(*) AS value FROM enterprises GROUP BY key ORDER BY value DESC'
  ).all()

  // Динамика регистраций по месяцам (последние 12).
  const monthly = db.prepare(`
    SELECT strftime('%Y-%m', registered_at) AS month, COUNT(*) AS value
    FROM enterprises
    WHERE registered_at >= date('now', '-12 months')
    GROUP BY month ORDER BY month
  `).all()

  // Топ-сектор и топ-регион для акцентов.
  const topSector = db.prepare(
    "SELECT sector AS key, COUNT(*) AS value FROM enterprises GROUP BY key ORDER BY value DESC LIMIT 1"
  ).get()

  // Услуги: подключено / всего.
  const svc = db.prepare(
    "SELECT SUM(status = 'connected') AS connected, COUNT(*) AS total FROM services"
  ).get()
  const servicesConnected = svc.connected || 0
  const servicesTotal = svc.total || 0

  // Индекс удовлетворённости услугами (аналог ASAN).
  const ratingAgg = db.prepare('SELECT ROUND(AVG(stars), 2) AS avg, COUNT(*) AS n FROM ratings').get()
  const satisfaction = {
    avg: ratingAgg.avg || 0,
    count: ratingAgg.n || 0,
    percent: ratingAgg.avg ? Math.round((ratingAgg.avg / 5) * 100) : 0
  }
  const byServiceRating = db.prepare(
    'SELECT service_type AS key, ROUND(AVG(stars), 2) AS value, COUNT(*) AS n FROM ratings GROUP BY key ORDER BY value DESC'
  ).all()

  // Экономический эффект (оценочные средние по демо-модели).
  const AVG_JOBS = 4            // рабочих мест на субъект
  const AVG_TURNOVER_BLN = 0.35 // млрд сум оборота в год на субъект
  const TAX_RATE = 0.12        // усреднённая налоговая нагрузка
  const effect = {
    jobs: totalEnterprises * AVG_JOBS,
    turnoverBln: Math.round(totalEnterprises * AVG_TURNOVER_BLN),
    taxesBln: Math.round(totalEnterprises * AVG_TURNOVER_BLN * TAX_RATE * 10) / 10
  }

  // Средний срок регистрации (мин, в демо ~0 дней — регистрация в 1 день).
  const durations = db.prepare(`
    SELECT (julianday(e.registered_at) - julianday(a.created_at)) AS d
    FROM enterprises e JOIN applications a ON a.id = e.application_id
  `).all().map((r) => r.d)
  const avgDays = durations.length
    ? Math.round((durations.reduce((s, d) => s + d, 0) / durations.length) * 10) / 10
    : 0

  // Распределение рейтингов (через тот же mock-скоринг).
  const ratingDist = { A: 0, B: 0, C: 0, D: 0 }
  for (const e of enterprises) {
    const connected = db.prepare(
      "SELECT COUNT(*) AS n FROM services WHERE enterprise_id = ? AND status = 'connected'"
    ).get(e.id).n
    const ageDays = Math.max(0,
      Math.floor((Date.now() - new Date(e.registered_at + 'Z').getTime()) / 86400000))
    const { rating } = scoring({ connectedServices: connected, ageDays, tin: e.tin })
    ratingDist[rating]++
  }

  // Сравнение с целевыми показателями из таклифа (двуязычные значения).
  const kpi = [
    { key: 'reg_days',
      label: { uz: 'Ro‘yxatga olish muddati', ru: 'Срок регистрации' },
      before: { uz: '10–15 kun', ru: '10–15 дней' },
      now: { uz: `${avgDays <= 1 ? '1' : avgDays} kun`, ru: `${avgDays <= 1 ? '1' : avgDays} дн.` } },
    { key: 'requests',
      label: { uz: 'Murojaatlar soni', ru: 'Число обращений' },
      before: { uz: '10–15', ru: '10–15' }, now: { uz: '1', ru: '1' } },
    { key: 'data_exchange',
      label: { uz: 'Ma’lumot almashinuvi', ru: 'Обмен данными' },
      before: { uz: 'cheklangan', ru: 'ограниченный' },
      now: { uz: '100% avtomatik', ru: '100% автомат.' } },
    { key: 'services_form',
      label: { uz: 'Xizmatlar shakli', ru: 'Форма услуг' },
      before: { uz: 'reaktiv', ru: 'реактивная' },
      now: { uz: 'proaktiv', ru: 'проактивная' } }
  ]

  res.json({
    summary: {
      totalEnterprises,
      totalApplications,
      registeredApps,
      servicesConnected,
      servicesTotal,
      avgRegistrationDays: avgDays,
      topSector: topSector?.key || null
    },
    monthly,
    bySector,
    byRegion,
    ratingDist,
    satisfaction,
    byServiceRating,
    effect,
    kpi
  })
})

export default router
