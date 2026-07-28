import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'
import { scoring } from '../lib/ai-engine.js'
import { matchPrograms } from '../lib/support-programs.js'

// E-советник (аналог Singapore GoBusiness e-Adviser): единый список
// «следующих шагов» — гранты + лицензии + действия под конкретный бизнес.
const router = Router()
router.use(requireAuth)

// Рекомендованные лицензии/разрешения по сектору.
const LICENSES = {
  food: { uz: 'Sanitariya ruxsatnomasi', ru: 'Санитарное разрешение' },
  retail: { uz: 'Savdo ruxsatnomasi', ru: 'Разрешение на торговлю' },
  manufacturing: { uz: 'Ekologik xulosa', ru: 'Экологическое заключение' },
  construction: { uz: 'Qurilish litsenziyasi', ru: 'Строительная лицензия' },
  export: { uz: 'Eksport shartnomasi ro‘yxati', ru: 'Регистрация экспортного контракта' },
  agro: { uz: 'Fitosanitariya sertifikati', ru: 'Фитосанитарный сертификат' }
}

// GET /api/adviser/:enterpriseId — приоритизированный список действий.
router.get('/:enterpriseId', (req, res) => {
  const ent = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(Number(req.params.enterpriseId))
  if (!ent) return apiError(res, 404, 'NO_ENT', 'Korxona topilmadi', 'Субъект не найден')
  const owner = db.prepare('SELECT user_id FROM applications WHERE id = ?').get(ent.application_id)
  if (owner?.user_id !== req.user.id && !['gov', 'operator'].includes(req.user.role)) {
    return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа')
  }

  const connected = db.prepare(
    "SELECT COUNT(*) AS n FROM services WHERE enterprise_id = ? AND status = 'connected'"
  ).get(ent.id).n
  const ageDays = Math.max(0,
    Math.floor((Date.now() - new Date(ent.registered_at + 'Z').getTime()) / 86400000))
  const sc = scoring({ connectedServices: connected, ageDays, tin: ent.tin })

  const rated = db.prepare('SELECT COUNT(*) AS n FROM ratings WHERE enterprise_id = ?').get(ent.id).n
  const steps = []

  // 1) Топ-грант из подбора поддержки
  const programs = matchPrograms({ sector: ent.sector, region: ent.region, ageDays, rating: sc.rating, score: sc.score, connectedServices: connected })
  const topGrant = programs[0]
  if (topGrant) {
    steps.push({
      type: 'grant', priority: 1, icon: 'gift',
      title: topGrant.name,
      desc: { uz: `Moslik ${topGrant.match}% — ariza berish tavsiya etiladi`, ru: `Соответствие ${topGrant.match}% — рекомендуем подать заявку` },
      link: '/cabinet'
    })
  }

  // 2) Рекомендованная лицензия по сектору
  const lic = LICENSES[ent.sector]
  if (lic) {
    steps.push({
      type: 'license', priority: 2, icon: 'file',
      title: lic,
      desc: { uz: 'Sohangiz uchun kerak bo‘lishi mumkin', ru: 'Может потребоваться для вашей отрасли' },
      link: '/services'
    })
  }

  // 3) Финансовая оценка проекта
  steps.push({
    type: 'action', priority: 3, icon: 'chart',
    title: { uz: 'Loyihani hisoblab ko‘ring', ru: 'Рассчитайте проект' },
    desc: { uz: 'Foyda va qoplanish muddatini bilib oling', ru: 'Узнайте прибыль и срок окупаемости' },
    link: '/calculator'
  })

  // 4) Оценить полученные услуги (если ещё не оценивал)
  if (rated === 0) {
    steps.push({
      type: 'action', priority: 4, icon: 'star',
      title: { uz: 'Xizmatlarni baholang', ru: 'Оцените услуги' },
      desc: { uz: 'Sifatni yaxshilashga yordam bering', ru: 'Помогите улучшить качество' },
      link: '/services'
    })
  }

  // 5) Скачать выписку из реестра
  steps.push({
    type: 'action', priority: 5, icon: 'file',
    title: { uz: 'Reestrdan ko‘chirma oling', ru: 'Получите выписку из реестра' },
    desc: { uz: 'Rasmiy hujjat — PDF', ru: 'Официальный документ — PDF' },
    link: `/document/${ent.application_id}/extract`
  })

  res.json({ steps: steps.sort((a, b) => a.priority - b.priority) })
})

export default router
