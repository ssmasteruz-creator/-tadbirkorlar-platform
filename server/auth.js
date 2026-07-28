import jwt from 'jsonwebtoken'

// В демо секрет берётся из окружения или падает на dev-значение.
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'
const COOKIE_NAME = 'ecpp_token'
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000 // 7 дней

export function signToken(user) {
  return jwt.sign(
    { id: user.id, pinfl: user.pinfl, full_name: user.full_name, role: user.role, agency: user.agency || null },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// Устанавливает httpOnly-cookie с JWT.
export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE_MS
  })
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME)
}

// Единый формат ошибки: { error: { code, message_uz, message_ru } }
export function apiError(res, status, code, message_uz, message_ru) {
  return res.status(status).json({ error: { code, message_uz, message_ru } })
}

// Middleware: требует валидный JWT, кладёт данные в req.user.
export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) {
    return apiError(res, 401, 'NO_AUTH', 'Avtorizatsiya talab qilinadi', 'Требуется авторизация')
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    return apiError(res, 401, 'BAD_TOKEN', 'Sessiya muddati tugagan', 'Сессия недействительна или истекла')
  }
}

// Возвращает данные пользователя из cookie или null (без ошибки).
export function optionalUser(req) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return null
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

// Middleware-фабрика: требует одну из указанных ролей.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Недостаточно прав')
    }
    next()
  }
}
