import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'

const router = Router()
router.use(requireAuth)

// Двуязычные подписи типов автоуслуг (для карточек на фронте).
export const SERVICE_LABELS = {
  gas: { uz: 'Gaz ta’minoti', ru: 'Газоснабжение', icon: '🔥' },
  electricity: { uz: 'Elektr ta’minoti', ru: 'Электроснабжение', icon: '⚡' },
  water: { uz: 'Suv ta’minoti', ru: 'Водоснабжение', icon: '💧' },
  sewage: { uz: 'Oqova (kanalizatsiya)', ru: 'Канализация', icon: '🚰' },
  cadastre: { uz: 'Kadastr', ru: 'Кадастр', icon: '🗺️' },
  license: { uz: 'Litsenziya', ru: 'Лицензия', icon: '📜' },
  subsidy: { uz: 'Subsidiya', ru: 'Субсидия', icon: '🎁' },
  credit: { uz: 'Kredit', ru: 'Кредит', icon: '🏦' },
  export: { uz: 'Eksport', ru: 'Экспорт', icon: '🚢' },
  program: { uz: 'Davlat dasturlari', ru: 'Госпрограммы', icon: '🏛️' }
}

// Проверка прав на субъект: владелец либо gov/operator.
function canAccess(ent, user) {
  if (['gov', 'operator'].includes(user.role)) return true
  const owner = db.prepare('SELECT user_id FROM applications WHERE id = ?').get(ent.application_id)
  return owner?.user_id === user.id
}

// GET /api/services/:enterpriseId — карточки автоуслуг субъекта.
router.get('/:enterpriseId', (req, res) => {
  const ent = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(Number(req.params.enterpriseId))
  if (!ent) {
    return apiError(res, 404, 'NO_ENT', 'Korxona topilmadi', 'Субъект не найден')
  }
  if (!canAccess(ent, req.user)) {
    return apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа')
  }
  const rows = db.prepare(
    'SELECT id, type, status, meta, updated_at FROM services WHERE enterprise_id = ? ORDER BY id'
  ).all(ent.id)
  const services = rows.map((s) => ({
    ...s,
    meta: s.meta ? JSON.parse(s.meta) : null,
    label: SERVICE_LABELS[s.type] || { uz: s.type, ru: s.type, icon: '•' }
  }))
  res.json({ enterprise: ent, services })
})

// GET /api/services — субъект(ы) текущего пользователя со сводкой услуг.
router.get('/', (req, res) => {
  const enterprises = db.prepare(`
    SELECT e.* FROM enterprises e
    JOIN applications a ON a.id = e.application_id
    WHERE a.user_id = ? ORDER BY e.id DESC
  `).all(req.user.id)
  const result = enterprises.map((e) => {
    const connected = db.prepare(
      "SELECT COUNT(*) AS n FROM services WHERE enterprise_id = ? AND status = 'connected'"
    ).get(e.id).n
    const total = db.prepare('SELECT COUNT(*) AS n FROM services WHERE enterprise_id = ?').get(e.id).n
    return { ...e, connected, total }
  })
  res.json({ enterprises: result })
})

export default router
