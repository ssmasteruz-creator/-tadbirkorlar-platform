import { Router } from 'express'
import { db } from '../db.js'
import { signToken, setAuthCookie, clearAuthCookie, requireAuth, apiError } from '../auth.js'

const router = Router()

// POST /api/auth/login — вход через mock OneID.
// { pinfl, full_name } — если пользователя нет, создаём как citizen (демо-провижининг).
router.post('/login', (req, res) => {
  const pinfl = String(req.body?.pinfl || '').trim()
  const fullName = String(req.body?.full_name || '').trim()

  if (!/^\d{14}$/.test(pinfl)) {
    return apiError(res, 400, 'BAD_PINFL',
      'JSHSHIR 14 ta raqamdan iborat bo‘lishi kerak',
      'ПИНФЛ должен состоять из 14 цифр')
  }

  let user = db.prepare('SELECT id, pinfl, full_name, role FROM users WHERE pinfl = ?').get(pinfl)

  if (!user) {
    if (!fullName) {
      return apiError(res, 400, 'NO_NAME',
        'F.I.Sh. kiritilishi shart', 'Укажите Ф.И.О.')
    }
    const info = db.prepare('INSERT INTO users (pinfl, full_name, role) VALUES (?, ?, ?)')
      .run(pinfl, fullName, 'citizen')
    user = { id: Number(info.lastInsertRowid), pinfl, full_name: fullName, role: 'citizen' }
  }

  const token = signToken(user)
  setAuthCookie(res, token)
  res.json({ user })
})

// GET /api/auth/me — текущий пользователь.
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, pinfl, full_name, role FROM users WHERE id = ?')
    .get(req.user.id)
  if (!user) {
    return apiError(res, 404, 'NO_USER', 'Foydalanuvchi topilmadi', 'Пользователь не найден')
  }
  res.json({ user })
})

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  clearAuthCookie(res)
  res.json({ ok: true })
})

export default router
