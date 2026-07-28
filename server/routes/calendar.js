import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'
import { matchPrograms } from '../lib/support-programs.js'
import { scoring } from '../lib/ai-engine.js'

// Календарь обязательств + лента уведомлений (жизнь после регистрации).
const router = Router()
router.use(requireAuth)

const daysLeft = (d) => Math.ceil((d.getTime() - Date.now()) / 86400000)
const iso = (d) => d.toISOString().slice(0, 10)

router.get('/:enterpriseId', (req, res) => {
  const ent = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(Number(req.params.enterpriseId))
  if (!ent) return apiError(res, 404, 'NO_ENT', 'Korxona topilmadi', 'Субъект не найден')
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(ent.application_id)
  if (app?.user_id !== req.user.id && !['gov', 'operator'].includes(req.user.role)) {
    return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа')
  }

  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()

  // Ежемесячный налог с оборота — до 20 числа следующего месяца.
  const taxDue = new Date(y, m + 1, 20)
  // Квартальная статистика — до 25 числа месяца после конца квартала.
  const qEndMonth = (Math.floor(m / 3) + 1) * 3 // 3,6,9,12
  const statDue = new Date(y, qEndMonth, 25)
  // Годовой финансовый отчёт — до 15 февраля следующего года.
  const annualDue = new Date(y + 1, 1, 15)

  const deadlines = [
    { title: { uz: 'Aylanmadan soliq hisoboti', ru: 'Отчёт по налогу с оборота' }, date: iso(taxDue), daysLeft: daysLeft(taxDue), kind: 'tax' },
    { title: { uz: 'Choraklik statistika hisoboti', ru: 'Квартальный статотчёт' }, date: iso(statDue), daysLeft: daysLeft(statDue), kind: 'stat' },
    { title: { uz: 'Yillik moliyaviy hisobot', ru: 'Годовой финансовый отчёт' }, date: iso(annualDue), daysLeft: daysLeft(annualDue), kind: 'annual' }
  ].sort((a, b) => a.daysLeft - b.daysLeft)

  // Уведомления (события платформы).
  const connected = db.prepare("SELECT COUNT(*) AS n FROM services WHERE enterprise_id = ? AND status='connected'").get(ent.id).n
  const ageDays = Math.max(0, Math.floor((Date.now() - new Date(ent.registered_at + 'Z').getTime()) / 86400000))
  const sc = scoring({ connectedServices: connected, ageDays, tin: ent.tin })
  const topGrant = matchPrograms({ sector: ent.sector, region: ent.region, ageDays, rating: sc.rating, score: sc.score, connectedServices: connected })[0]

  const notifications = [
    { icon: 'plug', title: { uz: 'Xizmatlar ulandi', ru: 'Услуги подключены' }, desc: { uz: `${connected} ta davlat xizmati avtomatik ulandi`, ru: `${connected} госуслуг подключено автоматически` } },
    topGrant && { icon: 'gift', title: { uz: 'Davlat yordami mavjud', ru: 'Доступна господдержка' }, desc: { uz: `${topGrant.name.uz} — ${topGrant.match}% moslik`, ru: `${topGrant.name.ru} — ${topGrant.match}% соответствие` } },
    { icon: 'star', title: { uz: 'Biznes bahosi', ru: 'Оценка бизнеса' }, desc: { uz: `Reytingingiz: ${sc.rating} (${sc.score} ball)`, ru: `Ваш рейтинг: ${sc.rating} (${sc.score} балла)` } },
    deadlines[0] && { icon: 'clock', title: { uz: 'Yaqin hisobot', ru: 'Скоро отчёт' }, desc: { uz: `${deadlines[0].title.uz} — ${deadlines[0].daysLeft} kun qoldi`, ru: `${deadlines[0].title.ru} — осталось ${deadlines[0].daysLeft} дн.` } }
  ].filter(Boolean)

  res.json({ deadlines, notifications })
})

export default router
