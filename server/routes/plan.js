import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'
import { businessPlanRules } from '../lib/ai-engine.js'
import * as claude from '../lib/claude.js'

// Генерация бизнес-плана для субъекта (Claude при наличии ключа, иначе правила).
const router = Router()
router.use(requireAuth)

router.get('/:enterpriseId', async (req, res) => {
  const ent = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(Number(req.params.enterpriseId))
  if (!ent) return apiError(res, 404, 'NO_ENT', 'Korxona topilmadi', 'Субъект не найден')
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(ent.application_id)
  if (app?.user_id !== req.user.id && !['gov', 'operator'].includes(req.user.role)) {
    return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа')
  }

  const lang = req.query.lang === 'uz' ? 'uz' : 'ru'

  // Последний сохранённый расчёт пользователя — для финансовой части.
  let finance = null
  const calc = db.prepare('SELECT results FROM calculations WHERE user_id = ? ORDER BY id DESC LIMIT 1').get(app.user_id)
  if (calc) {
    try {
      const r = JSON.parse(calc.results)
      finance = {
        initial: r.initial ?? '—',
        npv: r.metrics?.npv?.value != null ? Math.round(r.metrics.npv.value) : '—',
        payback: r.metrics?.dpp?.value != null ? Math.round(r.metrics.dpp.value * 10) / 10 : '—',
        roi: r.metrics?.roi?.value != null ? Math.round(r.metrics.roi.value) : '—'
      }
    } catch { /* игнор */ }
  }

  const input = { idea: app.business_idea, sector: ent.sector, region: ent.region, lang, finance }
  let plan = null
  if (claude.isEnabled()) {
    try {
      plan = await claude.businessPlanAI(input)
    } catch (e) {
      console.warn('[plan] Claude недоступен, откат на правила:', e.message)
    }
  }
  if (!plan) plan = businessPlanRules(input)

  res.json({ plan, enterprise: { name: ent.name, tin: ent.tin, region: ent.region, sector: ent.sector } })
})

export default router
