// Заглушка AI-сервисов: детерминированная логика по правилам.
// Интерфейс готов под замену на реальную LLM (диагностика / скоринг / чат).

// Простой детерминированный хэш строки → число.
function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

const HIGH_RISK_KW = ['valyuta', 'kredit', 'qarz', 'crypto', 'kripto', 'import', 'aksiz', 'qimor']
const LOW_RISK_KW = ['xizmat', 'ta’lim', 'talim', 'onlayn', 'dasturlash', 'it', 'qishloq', 'agro', 'oziq']

const TAX_REGIME = {
  retail: { uz: 'Aylanmadan soliq (4%)', ru: 'Налог с оборота (4%)' },
  it: { uz: 'IT-park imtiyozlari', ru: 'Льготы IT-парка' },
  agro: { uz: 'Yagona yer solig‘i', ru: 'Единый земельный налог' },
  manufacturing: { uz: 'Umumbelgilangan tartib', ru: 'Общеустановленный режим' },
  services: { uz: 'Aylanmadan soliq (4%)', ru: 'Налог с оборота (4%)' },
  food: { uz: 'Aylanmadan soliq (4%)', ru: 'Налог с оборота (4%)' },
  construction: { uz: 'Umumbelgilangan tartib', ru: 'Общеустановленный режим' },
  export: { uz: 'Eksport imtiyozlari (0% QQS)', ru: 'Экспортные льготы (0% НДС)' }
}

const STARTUP_STEPS = [
  { uz: 'Biznes rejangizni yozib chiqing', ru: 'Напишите план своего бизнеса' },
  { uz: 'Qaysi soliqni to‘lashni tanlang', ru: 'Выберите, какой налог будете платить' },
  { uz: 'Bank hisobingizni ishga tushiring', ru: 'Включите свой банковский счёт' },
  { uz: 'Gaz, suv, elektrni ulang', ru: 'Подключите газ, воду, свет' },
  { uz: 'Mijozlarni jalb qilishni boshlang', ru: 'Начните привлекать клиентов' }
]

// Диагностика бизнес-идеи → рыночный балл, уровень риска, рекомендованная модель.
export function diagnose(idea = '', sector = 'services') {
  const text = String(idea).toLowerCase()
  const base = 55 + (hashStr(text + '|' + sector) % 41) // 55..95
  const marketScore = Math.min(95, base)

  let risk = 'medium'
  if (HIGH_RISK_KW.some((k) => text.includes(k))) risk = 'high'
  else if (LOW_RISK_KW.some((k) => text.includes(k)) || ['it', 'agro', 'services'].includes(sector)) risk = 'low'

  const recommendedModel = {
    ownership: 'MChJ',
    ownership_label: { uz: 'Mas’uliyati cheklangan jamiyat', ru: 'ООО (MChJ)' },
    tax_regime: TAX_REGIME[sector] || TAX_REGIME.services,
    startup_steps: STARTUP_STEPS,
    note: risk === 'high'
      ? { uz: 'Risk yuqori — pul rejasini yaxshilab o‘ylab ko‘ring.', ru: 'Риск высокий — хорошо продумайте, куда пойдут деньги.' }
      : { uz: 'Bu sohada imkoniyat yaxshi.', ru: 'В этой сфере хорошие возможности.' }
  }

  return { market_score: marketScore, risk_level: risk, recommended_model: recommendedModel }
}

// Скоринг зарегистрированного субъекта на основе подключённых услуг и «возраста».
export function scoring({ connectedServices = 0, ageDays = 0, tin = '' }) {
  const seed = hashStr(String(tin))
  let score = 500 + connectedServices * 25 + Math.min(200, ageDays * 2) + (seed % 100)
  score = Math.max(300, Math.min(900, score))

  let rating = 'D'
  if (score >= 750) rating = 'A'
  else if (score >= 650) rating = 'B'
  else if (score >= 550) rating = 'C'

  const riskIndex = Math.max(1, Math.min(100, 100 - Math.round((score - 300) / 6)))
  return { score, rating, risk_index: riskIndex }
}

// Чат-бот бизнес-консультанта: интент по ключевым словам → шаблонный ответ.
const REPLIES = {
  tax: {
    uz: 'Yillik savdongiz 1 mlrd so‘mdan kam bo‘lsa, eng qulayi — savdodan 4% soliq to‘lash.',
    ru: 'Если продажи за год меньше 1 млрд сум, удобнее всего платить 4% с оборота.'
  },
  credit: {
    uz: 'Biznesingiz bahosi yaxshi bo‘lsa, past foizli kredit olishingiz mumkin. Bahoni kabinetda ko‘rasiz.',
    ru: 'Если оценка вашего бизнеса хорошая, можно взять кредит под низкий процент. Оценку видно в кабинете.'
  },
  export: {
    uz: 'Chet elga sotsangiz, QQS to‘lamaysiz (0%) va bojxonada yengilliklar bor.',
    ru: 'Если продаёте за границу, НДС платить не нужно (0%) и на таможне есть льготы.'
  },
  register: {
    uz: 'Biznes ochish 6 qadamdan iborat va bir kunda tugaydi. «Biznes ochish» tugmasini bosing.',
    ru: 'Открытие бизнеса — это 6 шагов, всё за один день. Нажмите «Открыть бизнес».'
  },
  default: {
    uz: 'Men sizning yordamchingizman. Soliq, kredit, chet elga sotish yoki biznes ochish haqida so‘rang.',
    ru: 'Я ваш помощник. Спросите про налоги, кредиты, продажи за границу или открытие бизнеса.'
  }
}

export function chat(message = '', lang = 'ru') {
  const t = String(message).toLowerCase()
  let intent = 'default'
  if (/(soliq|налог|tax|qqs|ндс)/.test(t)) intent = 'tax'
  else if (/(kredit|кредит|credit|qarz|заём|заем)/.test(t)) intent = 'credit'
  else if (/(eksport|экспорт|export)/.test(t)) intent = 'export'
  else if (/(ro.?yxat|регистрац|register|ochish|открыт)/.test(t)) intent = 'register'
  const reply = REPLIES[intent][lang === 'uz' ? 'uz' : 'ru']
  return { intent, reply }
}
