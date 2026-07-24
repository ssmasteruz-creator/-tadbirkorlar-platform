import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, apiError } from '../auth.js'
import { diagnose } from '../lib/ai-engine.js'
import * as claude from '../lib/claude.js'
import { publicQuestions, grade } from '../lib/test-bank.js'
import {
  genTIN, genBankAccount, genStatCode, genCertNumber, genEdsSerial, genEnterpriseName
} from '../lib/id-gen.js'

const router = Router()
router.use(requireAuth)

const SERVICE_TYPES = ['gas', 'electricity', 'water', 'sewage', 'cadastre',
  'license', 'subsidy', 'credit', 'export', 'program']

// Загружает заявку и проверяет права (владелец, либо gov/operator).
function loadOwned(req, res) {
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(Number(req.params.id))
  if (!app) {
    apiError(res, 404, 'NO_APP', 'Ariza topilmadi', 'Заявка не найдена')
    return null
  }
  if (app.user_id !== req.user.id && !['gov', 'operator'].includes(req.user.role)) {
    apiError(res, 403, 'FORBIDDEN', 'Ruxsat yo‘q', 'Нет доступа к этой заявке')
    return null
  }
  return app
}

function progressOf(appId) {
  let p = db.prepare('SELECT * FROM training_progress WHERE application_id = ?').get(appId)
  if (!p) {
    db.prepare('INSERT INTO training_progress (application_id) VALUES (?)').run(appId)
    p = db.prepare('SELECT * FROM training_progress WHERE application_id = ?').get(appId)
  }
  return p
}

// --- Этап 1: создать заявку ------------------------------------------------
router.post('/', (req, res) => {
  const { business_idea = '', region = '', sector = '' } = req.body || {}
  if (!String(business_idea).trim()) {
    return apiError(res, 400, 'NO_IDEA', 'Biznes g‘oyasini kiriting', 'Укажите бизнес-идею')
  }
  const info = db.prepare(
    `INSERT INTO applications (user_id, status, business_idea, region, sector)
     VALUES (?, 'draft', ?, ?, ?)`
  ).run(req.user.id, business_idea, region, sector)
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(Number(info.lastInsertRowid))
  res.status(201).json({ application: app })
})

// --- Этап 2: AI-диагностика ------------------------------------------------
router.post('/:id/ai', async (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  let result = null
  if (claude.isEnabled()) {
    try {
      result = await claude.diagnoseAI({
        idea: app.business_idea, sector: app.sector, region: app.region
      })
    } catch (e) {
      console.warn('[ai] Claude недоступен, откат на правила:', e.message)
    }
  }
  if (!result) result = { ...diagnose(app.business_idea, app.sector), source: 'rules' }
  db.prepare(
    `INSERT INTO ai_reports (application_id, market_score, risk_level, recommended_model)
     VALUES (?, ?, ?, ?)`
  ).run(app.id, result.market_score, result.risk_level, JSON.stringify(result.recommended_model))
  db.prepare("UPDATE applications SET status = 'ai_done' WHERE id = ?").run(app.id)
  res.json({ report: result })
})

// --- Этап 3: обучение ------------------------------------------------------
router.get('/:id/training', (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  const modules = db.prepare('SELECT id, code, title_uz, title_ru, hours FROM modules ORDER BY code').all()
  const progress = progressOf(app.id)
  res.json({ modules, progress })
})

router.post('/:id/training/complete', (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  const total = db.prepare('SELECT COUNT(*) AS n FROM modules').get().n
  const done = Math.max(0, Math.min(total, Number(req.body?.modules_done ?? total)))
  progressOf(app.id)
  db.prepare(
    `UPDATE training_progress SET modules_done = ?, updated_at = datetime('now') WHERE application_id = ?`
  ).run(done, app.id)
  db.prepare("UPDATE applications SET status = 'training' WHERE id = ?").run(app.id)
  res.json({ modules_done: done, total })
})

// --- Этап 4: тест ----------------------------------------------------------
router.get('/:id/test', (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  const lang = req.query.lang === 'uz' ? 'uz' : 'ru'
  res.json({ questions: publicQuestions(lang) })
})

router.post('/:id/test', (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  const result = grade(req.body?.answers || {})
  progressOf(app.id)
  db.prepare(
    `UPDATE training_progress SET test_score = ?, passed = ?, updated_at = datetime('now')
     WHERE application_id = ?`
  ).run(result.score, result.passed ? 1 : 0, app.id)
  if (result.passed) {
    db.prepare("UPDATE applications SET status = 'tested' WHERE id = ?").run(app.id)
  }
  res.json(result)
})

// --- Этап 5: сертификат ----------------------------------------------------
router.post('/:id/certificate', (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  const progress = progressOf(app.id)
  if (!progress.passed) {
    return apiError(res, 400, 'NOT_PASSED', 'Test topshirilmagan', 'Тест не пройден')
  }
  let cert = db.prepare('SELECT * FROM certificates WHERE application_id = ?').get(app.id)
  if (!cert) {
    const user = db.prepare('SELECT full_name, pinfl FROM users WHERE id = ?').get(app.user_id)
    const year = new Date().getFullYear()
    const number = genCertNumber(year)
    const qrPayload = JSON.stringify({ number, name: user.full_name, pinfl: user.pinfl, year })
    db.prepare(
      'INSERT INTO certificates (application_id, number, qr_payload) VALUES (?, ?, ?)'
    ).run(app.id, number, qrPayload)
    cert = db.prepare('SELECT * FROM certificates WHERE application_id = ?').get(app.id)
  }
  db.prepare("UPDATE applications SET status = 'certified' WHERE id = ?").run(app.id)
  res.json({ certificate: cert })
})

// --- Этап 6: автоматическая регистрация субъекта ---------------------------
router.post('/:id/register', (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  const cert = db.prepare('SELECT * FROM certificates WHERE application_id = ?').get(app.id)
  if (!cert) {
    return apiError(res, 400, 'NO_CERT', 'Sertifikat mavjud emas', 'Нет сертификата — пройдите этапы обучения')
  }
  const existing = db.prepare('SELECT * FROM enterprises WHERE application_id = ?').get(app.id)
  if (existing) {
    return res.json({ enterprise: existing, already: true })
  }

  db.exec('BEGIN')
  try {
    const info = db.prepare(
      `INSERT INTO enterprises (application_id, name, tin, bank_account, stat_code, eds_serial, region, sector)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      app.id, genEnterpriseName(app.sector), genTIN(), genBankAccount(),
      genStatCode(app.region, app.sector), genEdsSerial(), app.region, app.sector
    )
    const entId = Number(info.lastInsertRowid)

    // Проактивное подключение всех автоуслуг.
    const insSvc = db.prepare(
      "INSERT INTO services (enterprise_id, type, status) VALUES (?, ?, 'connected')"
    )
    for (const t of SERVICE_TYPES) insSvc.run(entId, t)

    db.prepare("UPDATE applications SET status = 'registered' WHERE id = ?").run(app.id)
    db.prepare("UPDATE users SET role = 'entrepreneur' WHERE id = ? AND role = 'citizen'").run(app.user_id)
    db.exec('COMMIT')

    const enterprise = db.prepare('SELECT * FROM enterprises WHERE id = ?').get(entId)
    res.status(201).json({ enterprise, services: SERVICE_TYPES.length })
  } catch (e) {
    db.exec('ROLLBACK')
    apiError(res, 500, 'REG_FAIL', 'Ro‘yxatga olishda xatolik', 'Ошибка регистрации: ' + e.message)
  }
})

// --- Состояние заявки (для степпера) ---------------------------------------
router.get('/:id', (req, res) => {
  const app = loadOwned(req, res)
  if (!app) return
  const report = db.prepare('SELECT * FROM ai_reports WHERE application_id = ? ORDER BY id DESC LIMIT 1').get(app.id)
  const progress = db.prepare('SELECT * FROM training_progress WHERE application_id = ?').get(app.id)
  const certificate = db.prepare('SELECT * FROM certificates WHERE application_id = ?').get(app.id)
  const enterprise = db.prepare('SELECT * FROM enterprises WHERE application_id = ?').get(app.id)
  if (report) report.recommended_model = JSON.parse(report.recommended_model || '{}')
  const owner = db.prepare('SELECT full_name FROM users WHERE id = ?').get(app.user_id)
  res.json({
    application: app, report, progress, certificate, enterprise,
    holder: owner?.full_name || null
  })
})

// --- Список моих заявок ----------------------------------------------------
router.get('/', (req, res) => {
  const apps = db.prepare(
    'SELECT * FROM applications WHERE user_id = ? ORDER BY id DESC'
  ).all(req.user.id)
  res.json({ applications: apps })
})

export default router
