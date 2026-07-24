import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'

const router = Router()
router.use(requireAuth)

// GET /api/calculations — история расчётов пользователя.
router.get('/', (req, res) => {
  const rows = db.prepare(
    'SELECT * FROM calculations WHERE user_id = ? ORDER BY id DESC LIMIT 50'
  ).all(req.user.id)
  res.json({
    calculations: rows.map((r) => ({
      ...r,
      inputs: JSON.parse(r.inputs),
      results: JSON.parse(r.results)
    }))
  })
})

// POST /api/calculations — сохранить расчёт.
router.post('/', (req, res) => {
  const { title = '', inputs, results } = req.body || {}
  if (!inputs || !results) {
    return apiError(res, 400, 'NO_DATA', 'Ma’lumot yetarli emas', 'Недостаточно данных')
  }
  const name = String(title).trim().slice(0, 120) || 'Loyiha / Проект'
  const info = db.prepare(
    'INSERT INTO calculations (user_id, title, inputs, results) VALUES (?, ?, ?, ?)'
  ).run(req.user.id, name, JSON.stringify(inputs), JSON.stringify(results))
  const row = db.prepare('SELECT * FROM calculations WHERE id = ?').get(Number(info.lastInsertRowid))
  res.status(201).json({
    calculation: { ...row, inputs: JSON.parse(row.inputs), results: JSON.parse(row.results) }
  })
})

// DELETE /api/calculations/:id
router.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM calculations WHERE id = ?').get(Number(req.params.id))
  if (!row) return apiError(res, 404, 'NO_CALC', 'Topilmadi', 'Не найдено')
  if (row.user_id !== req.user.id) {
    return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа')
  }
  db.prepare('DELETE FROM calculations WHERE id = ?').run(row.id)
  res.json({ ok: true })
})

export default router
