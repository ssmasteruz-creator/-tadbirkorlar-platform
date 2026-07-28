import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'

// Оценка полученных госуслуг (аналог ASAN — индекс удовлетворённости).
const router = Router()
router.use(requireAuth)

function ownEnterprise(req, res, entId) {
  const ent = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(Number(entId))
  if (!ent) { apiError(res, 404, 'NO_ENT', 'Korxona topilmadi', 'Субъект не найден'); return null }
  const owner = db.prepare('SELECT user_id FROM applications WHERE id = ?').get(ent.application_id)
  if (owner?.user_id !== req.user.id && !['gov', 'operator'].includes(req.user.role)) {
    apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа'); return null
  }
  return ent
}

// GET /api/ratings/:enterpriseId — оценки услуг субъекта.
router.get('/:enterpriseId', (req, res) => {
  const ent = ownEnterprise(req, res, req.params.enterpriseId)
  if (!ent) return
  const rows = db.prepare('SELECT service_type, stars, comment FROM ratings WHERE enterprise_id = ?').all(ent.id)
  const map = {}
  for (const r of rows) map[r.service_type] = { stars: r.stars, comment: r.comment }
  res.json({ ratings: map })
})

// POST /api/ratings — поставить/обновить оценку. { enterpriseId, service_type, stars, comment }
router.post('/', (req, res) => {
  const { enterpriseId, service_type, stars, comment = '' } = req.body || {}
  const ent = ownEnterprise(req, res, enterpriseId)
  if (!ent) return
  const s = Number(stars)
  if (!(s >= 1 && s <= 5)) {
    return apiError(res, 400, 'BAD_STARS', 'Baho 1–5 bo‘lishi kerak', 'Оценка должна быть 1–5')
  }
  db.prepare(`
    INSERT INTO ratings (enterprise_id, service_type, stars, comment)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(enterprise_id, service_type)
    DO UPDATE SET stars = excluded.stars, comment = excluded.comment, created_at = datetime('now')
  `).run(ent.id, String(service_type), s, String(comment))
  res.json({ ok: true })
})

export default router
