// Интеграция с Claude API (Anthropic). Если ключ ANTHROPIC_API_KEY не задан —
// вызывающий код откатывается на правила из ai-engine.js.
import Anthropic from '@anthropic-ai/sdk'

const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-4-8'

let client = null
export function isEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY)
}
function getClient() {
  if (!client) client = new Anthropic()
  return client
}

// Схема структурированного ответа для диагностики бизнес-идеи.
const DIAGNOSE_SCHEMA = {
  type: 'object',
  properties: {
    market_score: { type: 'integer' },
    risk_level: { type: 'string', enum: ['low', 'medium', 'high'] },
    ownership_uz: { type: 'string' },
    ownership_ru: { type: 'string' },
    tax_regime_uz: { type: 'string' },
    tax_regime_ru: { type: 'string' },
    note_uz: { type: 'string' },
    note_ru: { type: 'string' },
    steps: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          uz: { type: 'string' },
          ru: { type: 'string' }
        },
        required: ['uz', 'ru'],
        additionalProperties: false
      }
    }
  },
  required: [
    'market_score', 'risk_level', 'ownership_uz', 'ownership_ru',
    'tax_regime_uz', 'tax_regime_ru', 'note_uz', 'note_ru', 'steps'
  ],
  additionalProperties: false
}

const DIAGNOSE_SYSTEM = `Siz O'zbekiston Respublikasi "Yagona ko'makchi" raqamli platformasining biznes-yordamchisisiz.
Вы — бизнес-помощник цифровой платформы Республики Узбекистан «Единый помощник».

Задача: оценить бизнес-идею начинающего предпринимателя в Узбекистане и дать практичный совет.

Требования к ответу:
- market_score: 0–100, реалистичная оценка рыночных возможностей идеи в Узбекистане.
- risk_level: low / medium / high — с учётом конкуренции, капиталоёмкости и регулирования.
- ownership: рекомендуемая форма (YaTT / MChJ и т.п.) — коротко.
- tax_regime: какой налог платить (например «Aylanmadan soliq 4%» / «Налог с оборота 4%»,
  для IT — льготы IT-парка, для экспорта — 0% НДС).
- steps: 4–6 конкретных первых шагов именно для этой идеи (не общие фразы).
- note: одно короткое предложение-вывод.

ЯЗЫК И СТИЛЬ — ЭТО ВАЖНО:
- Пишите ПРОСТЫМИ словами, как помощник предпринимателю, а не как чиновник.
- Никакого канцелярита и сложных терминов. Короткие предложения.
- Поля *_uz — на узбекском (латиница), поля *_ru — на русском. Смысл одинаковый.
- Учитывайте реалии Узбекистана: сумы, местные рынки, законы, IT-парк, экспорт.`

// Диагностика бизнес-идеи через Claude. Возвращает объект в формате ai-engine.diagnose().
export async function diagnoseAI({ idea, sector, region }) {
  const res = await getClient().messages.create({
    model: MODEL,
    max_tokens: 4000,
    thinking: { type: 'adaptive' },
    output_config: {
      effort: 'medium',
      format: { type: 'json_schema', schema: DIAGNOSE_SCHEMA }
    },
    system: DIAGNOSE_SYSTEM,
    messages: [{
      role: 'user',
      content: `Biznes g'oyasi / Бизнес-идея: ${idea}
Soha / Сектор: ${sector || 'не указан'}
Hudud / Регион: ${region || 'не указан'}

Оцените эту идею и верните JSON по схеме.`
    }]
  })

  const text = res.content.find((b) => b.type === 'text')?.text || '{}'
  const d = JSON.parse(text)

  return {
    market_score: Math.max(0, Math.min(100, Number(d.market_score) || 0)),
    risk_level: ['low', 'medium', 'high'].includes(d.risk_level) ? d.risk_level : 'medium',
    recommended_model: {
      ownership: d.ownership_uz,
      ownership_label: { uz: d.ownership_uz, ru: d.ownership_ru },
      tax_regime: { uz: d.tax_regime_uz, ru: d.tax_regime_ru },
      startup_steps: Array.isArray(d.steps) ? d.steps.slice(0, 6) : [],
      note: { uz: d.note_uz, ru: d.note_ru }
    },
    source: 'claude'
  }
}

// --- Генерация бизнес-плана ---
const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'array', items: { type: 'string' } },
    market: { type: 'array', items: { type: 'string' } },
    model: { type: 'array', items: { type: 'string' } },
    finance: { type: 'array', items: { type: 'string' } },
    risks: { type: 'array', items: { type: 'string' } },
    year_plan: { type: 'array', items: { type: 'string' } }
  },
  required: ['summary', 'market', 'model', 'finance', 'risks', 'year_plan'],
  additionalProperties: false
}

const PLAN_SYSTEM = `Вы — бизнес-помощник платформы «Единый помощник» (Узбекистан).
Составьте краткий, но конкретный бизнес-план для начинающего предпринимателя.

Разделы (каждый — 2–4 коротких пункта, простыми словами, без канцелярита):
- summary: суть бизнеса, форма (YaTT/MChJ), налоговый режим, стартовый капитал.
- market: спрос, клиенты, конкуренты в Узбекистане.
- model: как зарабатывает — товары/услуги, каналы продаж, цена.
- finance: доходы, расходы, окупаемость (используйте переданные цифры, если есть).
- risks: 2–3 реальных риска и как их снизить.
- year_plan: 4–6 шагов на первый год по месяцам/кварталам.

Реалии Узбекистана: сумы, IT-парк, налог с оборота 4%, экспорт 0% НДС.
Пишите на языке, который просят (uz — узбекская латиница, ru — русский). Пункты — короткие.`

// Генерация бизнес-плана через Claude. finance — необязательные цифры калькулятора.
export async function businessPlanAI({ idea, sector, region, lang = 'ru', finance = null }) {
  const fin = finance
    ? `Цифры проекта: стартовые вложения ${finance.initial}, NPV ${finance.npv}, окупаемость ${finance.payback} лет, ROI ${finance.roi}%.`
    : 'Точных цифр нет — дайте ориентировочную оценку.'
  const res = await getClient().messages.create({
    model: MODEL,
    max_tokens: 4000,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: PLAN_SCHEMA } },
    system: PLAN_SYSTEM,
    messages: [{
      role: 'user',
      content: `[til/язык: ${lang}] Biznes g'oyasi / Идея: ${idea}\nSoha/Сектор: ${sector}\nHudud/Регион: ${region}\n${fin}\n\nВерните JSON по схеме.`
    }]
  })
  const text = res.content.find((b) => b.type === 'text')?.text || '{}'
  const p = JSON.parse(text)
  return { ...p, source: 'claude' }
}

const CHAT_SYSTEM = `Siz "Yagona ko'makchi" platformasining yordamchisisiz — O'zbekistondagi tadbirkorlar uchun.
Вы — помощник платформы «Единый помощник» для предпринимателей Узбекистана.

Правила:
- Отвечайте ПРОСТО и коротко (2–4 предложения), как живой помощник, без канцелярита.
- Темы: налоги, регистрация бизнеса, кредиты, субсидии, экспорт, отчётность, госуслуги.
- Учитывайте законы и реалии Узбекистана (сумы, IT-парк, налог с оборота 4%, экспорт 0% НДС).
- Если вопрос не про бизнес — вежливо верните разговор к делу.
- Если не уверены в точной цифре — скажите об этом и посоветуйте проверить у оператора.
- Отвечайте на том языке, который просят: uz — узбекский (латиница), ru — русский.`

// Чат-помощник. history — массив {role:'user'|'assistant', text}.
export async function chatAI({ message, lang = 'ru', history = [] }) {
  const msgs = history.slice(-8).map((m) => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.text || '')
  }))
  msgs.push({
    role: 'user',
    content: `[javob tili / язык ответа: ${lang}]\n${message}`
  })

  const res = await getClient().messages.create({
    model: MODEL,
    max_tokens: 1200,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'low' },
    system: CHAT_SYSTEM,
    messages: msgs
  })

  if (res.stop_reason === 'refusal') {
    return { reply: lang === 'uz' ? 'Bu savolga javob bera olmayman.' : 'Не могу ответить на этот вопрос.', source: 'claude' }
  }
  const reply = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim()
  return { reply, source: 'claude' }
}
