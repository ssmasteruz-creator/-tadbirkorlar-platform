import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'
import { scoring } from '../lib/ai-engine.js'

// Бенчмарк: сравнение субъекта со средним по его отрасли (по демо-выборке).
const router = Router()
router.use(requireAuth)

function scoreOf(ent) {
  const connected = db.prepare(
    "SELECT COUNT(*) AS n FROM services WHERE enterprise_id = ? AND status = 'connected'"
  ).get(ent.id).n
  const ageDays = Math.max(0,
    Math.floor((Date.now() - new Date(ent.registered_at + 'Z').getTime()) / 86400000))
  return { score: scoring({ connectedServices: connected, ageDays, tin: ent.tin }).score, connected }
}

router.get('/:enterpriseId', (req, res) => {
  const ent = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(Number(req.params.enterpriseId))
  if (!ent) return apiError(res, 404, 'NO_ENT', 'Korxona topilmadi', 'Субъект не найден')
  const owner = db.prepare('SELECT user_id FROM applications WHERE id = ?').get(ent.application_id)
  if (owner?.user_id !== req.user.id && !['gov', 'operator'].includes(req.user.role)) {
    return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа')
  }

  const you = scoreOf(ent)
  const peers = db.prepare('SELECT * FROM enterprises WHERE sector = ?').all(ent.sector)
  const scores = peers.map((p) => scoreOf(p).score)
  const avgScore = Math.round(scores.reduce((s, v) => s + v, 0) / (scores.length || 1))
  const avgConnected = Math.round(
    (peers.reduce((s, p) => s + scoreOf(p).connected, 0) / (peers.length || 1)) * 10) / 10

  // Процентиль: доля равных или ниже по баллу.
  const below = scores.filter((v) => v <= you.score).length
  const percentile = Math.round((below / (scores.length || 1)) * 100)
  const topPercent = Math.max(1, 100 - percentile)

  res.json({
    sector: ent.sector,
    count: peers.length,
    you: { score: you.score, connected: you.connected },
    avg: { score: avgScore, connected: avgConnected },
    topPercent,
    aboveAvg: you.score >= avgScore
  })
})

export default router
