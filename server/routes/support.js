import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'
import { scoring } from '../lib/ai-engine.js'
import { matchPrograms } from '../lib/support-programs.js'

const router = Router()
router.use(requireAuth)

// GET /api/support/:enterpriseId — подобранные меры господдержки.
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

  const programs = matchPrograms({
    sector: ent.sector, region: ent.region, ageDays,
    rating: sc.rating, score: sc.score, connectedServices: connected
  })
  res.json({ programs })
})

export default router
