import express from 'express'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { initDb } from './db.js'
import authRoutes from './routes/auth.js'
import registrationRoutes from './routes/registration.js'
import aiRoutes from './routes/ai.js'
import servicesRoutes from './routes/services.js'
import dashboardRoutes from './routes/dashboard.js'
import calculationsRoutes from './routes/calculations.js'
import supportRoutes from './routes/support.js'
import agenciesRoutes from './routes/agencies.js'
import registryRoutes from './routes/registry.js'
import ratingsRoutes from './routes/ratings.js'
import adviserRoutes from './routes/adviser.js'
import planRoutes from './routes/plan.js'
import benchmarkRoutes from './routes/benchmark.js'
import calendarRoutes from './routes/calendar.js'

// Локальные настройки из .env (ключ Claude и пр.), если файл есть.
try {
  process.loadEnvFile()
} catch {
  /* .env отсутствует — работаем на переменных окружения */
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isProd = process.env.NODE_ENV === 'production'
const PORT = process.env.PORT || 3001

// Инициализация БД (миграции + сидинг справочников) до старта сервера.
initDb()

const app = express()
app.use(express.json())
app.use(cookieParser())

// Проверка работоспособности API (используется каркасом фронтенда).
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', env: isProd ? 'production' : 'development', ts: Date.now() })
})

// Роуты
app.use('/api/auth', authRoutes)
app.use('/api/registration', registrationRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/services', servicesRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/calculations', calculationsRoutes)
app.use('/api/support', supportRoutes)
app.use('/api/agencies', agenciesRoutes)
app.use('/api/registry', registryRoutes)
app.use('/api/ratings', ratingsRoutes)
app.use('/api/adviser', adviserRoutes)
app.use('/api/plan', planRoutes)
app.use('/api/benchmark', benchmarkRoutes)
app.use('/api/calendar', calendarRoutes)

// В проде Express отдаёт собранный фронтенд из ../dist.
if (isProd) {
  const distDir = path.join(__dirname, '..', 'dist')
  app.use(express.static(distDir))
  app.get('*', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`[API] http://localhost:${PORT} (${isProd ? 'production' : 'development'})`)
})
