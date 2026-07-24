import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'
import { diagnose, chat, scoring } from '../lib/ai-engine.js'
import * as claude from '../lib/claude.js'

const router = Router()
router.use(requireAuth)

// GET /api/ai/status — включён ли настоящий AI (для индикатора в интерфейсе).
router.get('/status', (req, res) => {
  res.json({ ai: claude.isEnabled() ? 'claude' : 'rules' })
})

// POST /api/ai/diagnose — быстрая диагностика идеи (без привязки к заявке).
router.post('/diagnose', async (req, res) => {
  const { business_idea = '', sector = 'services', region = '' } = req.body || {}
  if (claude.isEnabled()) {
    try {
      return res.json({ report: await claude.diagnoseAI({ idea: business_idea, sector, region }) })
    } catch (e) {
      console.warn('[ai] Claude недоступен, откат на правила:', e.message)
    }
  }
  res.json({ report: { ...diagnose(business_idea, sector), source: 'rules' } })
})

// POST /api/ai/chat — бизнес-консультант.
router.post('/chat', async (req, res) => {
  const { message = '', lang = 'ru', history = [] } = req.body || {}
  if (claude.isEnabled()) {
    try {
      return res.json(await claude.chatAI({ message, lang, history }))
    } catch (e) {
      console.warn('[ai] Claude недоступен, откат на правила:', e.message)
    }
  }
  res.json({ ...chat(message, lang), source: 'rules' })
})

// GET /api/ai/scoring/:enterpriseId — скоринг субъекта.
router.get('/scoring/:enterpriseId', (req, res) => {
  const ent = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(Number(req.params.enterpriseId))
  if (!ent) {
    return apiError(res, 404, 'NO_ENT', 'Korxona topilmadi', 'Субъект не найден')
  }
  const owner = db.prepare('SELECT user_id FROM applications WHERE id = ?').get(ent.application_id)
  if (owner?.user_id !== req.user.id && !['gov', 'operator'].includes(req.user.role)) {
    return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа')
  }
  const connected = db.prepare(
    "SELECT COUNT(*) AS n FROM services WHERE enterprise_id = ? AND status = 'connected'"
  ).get(ent.id).n
  const ageDays = Math.max(0,
    Math.floor((Date.now() - new Date(ent.registered_at + 'Z').getTime()) / 86400000))
  res.json({ scoring: scoring({ connectedServices: connected, ageDays, tin: ent.tin }) })
})

export default router
