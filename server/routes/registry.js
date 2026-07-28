import { Router } from 'express'
import { db } from '../db.js'

// Публичный реестр (без авторизации) — аналог Estonia e-Business Register.
// Отдаём только бизнес-данные, без персональных (ПИНФЛ и т.п.).
const router = Router()

// GET /api/registry?q=... — поиск зарегистрированных субъектов.
router.get('/', (req, res) => {
  const q = String(req.query.q || '').trim()
  const like = `%${q}%`
  const rows = q
    ? db.prepare(`
        SELECT name, tin, region, sector, registered_at
        FROM enterprises
        WHERE name LIKE ? OR tin LIKE ?
        ORDER BY registered_at DESC LIMIT 50
      `).all(like, like)
    : db.prepare(`
        SELECT name, tin, region, sector, registered_at
        FROM enterprises ORDER BY registered_at DESC LIMIT 20
      `).all()
  const total = db.prepare('SELECT COUNT(*) AS n FROM enterprises').get().n
  res.json({ total, count: rows.length, results: rows })
})

// GET /api/registry/verify/:number — проверка сертификата предпринимателя.
router.get('/verify/:number', (req, res) => {
  const number = String(req.params.number || '').trim()
  const cert = db.prepare('SELECT * FROM certificates WHERE number = ?').get(number)
  if (!cert) {
    return res.json({ valid: false })
  }
  const ent = db.prepare('SELECT name, tin, region, sector, registered_at FROM enterprises WHERE application_id = ?')
    .get(cert.application_id)
  res.json({
    valid: true,
    number: cert.number,
    issued_at: cert.issued_at,
    enterprise: ent || null
  })
})

export default router
