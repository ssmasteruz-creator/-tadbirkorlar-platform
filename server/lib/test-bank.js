// Двуязычный банк тест-вопросов (этап 4 регистрации).
// correct — индекс правильного варианта (на клиент не отдаётся).
export const QUESTIONS = [
  {
    id: 'q1',
    uz: 'Kichik biznes uchun aylanmadan soliqning standart stavkasi qancha?',
    ru: 'Какова стандартная ставка налога с оборота для малого бизнеса?',
    options: { uz: ['2%', '4%', '12%', '15%'], ru: ['2%', '4%', '12%', '15%'] },
    correct: 1
  },
  {
    id: 'q2',
    uz: 'MChJ nimani anglatadi?',
    ru: 'Что означает MChJ (ООО)?',
    options: {
      uz: ['Yakka tartibdagi tadbirkor', 'Mas’uliyati cheklangan jamiyat', 'Aksiyadorlik jamiyati', 'Davlat korxonasi'],
      ru: ['Индивидуальный предприниматель', 'Общество с ограниченной ответственностью', 'Акционерное общество', 'Госпредприятие']
    },
    correct: 1
  },
  {
    id: 'q3',
    uz: 'Eksportda QQS stavkasi qancha?',
    ru: 'Какая ставка НДС при экспорте?',
    options: { uz: ['0%', '12%', '15%', '20%'], ru: ['0%', '12%', '15%', '20%'] },
    correct: 0
  },
  {
    id: 'q4',
    uz: 'Biznes-reja birinchi navbatda nimani belgilaydi?',
    ru: 'Что в первую очередь определяет бизнес-план?',
    options: {
      uz: ['Ofis rangini', 'Maqsad va moliyaviy modelni', 'Xodimlar sonini', 'Logotipni'],
      ru: ['Цвет офиса', 'Цель и финансовую модель', 'Число сотрудников', 'Логотип']
    },
    correct: 1
  },
  {
    id: 'q5',
    uz: 'Elektron raqamli imzo (ERI) nima uchun kerak?',
    ru: 'Для чего нужна электронная цифровая подпись (ЭЦП)?',
    options: {
      uz: ['Reklama uchun', 'Hujjatlarni yuridik imzolash uchun', 'Internet tezligi uchun', 'Dizayn uchun'],
      ru: ['Для рекламы', 'Для юридического подписания документов', 'Для скорости интернета', 'Для дизайна']
    },
    correct: 1
  },
  {
    id: 'q6',
    uz: 'Moliyaviy savodxonlik nimani o‘z ichiga oladi?',
    ru: 'Что включает финансовая грамотность?',
    options: {
      uz: ['Faqat marketing', 'Byudjet, xarajat va daromadni boshqarish', 'Faqat soliq', 'Faqat kredit'],
      ru: ['Только маркетинг', 'Управление бюджетом, расходами и доходами', 'Только налоги', 'Только кредиты']
    },
    correct: 1
  },
  {
    id: 'q7',
    uz: 'Mehnat shartnomasi kim bilan tuziladi?',
    ru: 'С кем заключается трудовой договор?',
    options: {
      uz: ['Mijoz bilan', 'Xodim bilan', 'Bank bilan', 'Soliq organi bilan'],
      ru: ['С клиентом', 'С работником', 'С банком', 'С налоговым органом']
    },
    correct: 1
  },
  {
    id: 'q8',
    uz: 'Marketingning asosiy maqsadi nima?',
    ru: 'Какова основная цель маркетинга?',
    options: {
      uz: ['Xarajatni oshirish', 'Mijozlarni jalb qilish va sotuvni oshirish', 'Soliqni kamaytirish', 'Ofis ochish'],
      ru: ['Увеличить расходы', 'Привлечь клиентов и повысить продажи', 'Снизить налог', 'Открыть офис']
    },
    correct: 1
  }
]

// Вопросы для клиента (без правильных ответов).
export function publicQuestions(lang = 'ru') {
  return QUESTIONS.map((q) => ({
    id: q.id,
    text: lang === 'uz' ? q.uz : q.ru,
    options: lang === 'uz' ? q.options.uz : q.options.ru
  }))
}

// Оценка ответов: answers = { q1: index, q2: index, ... }. Порог прохождения — 60%.
export function grade(answers = {}) {
  let correct = 0
  for (const q of QUESTIONS) {
    if (Number(answers[q.id]) === q.correct) correct++
  }
  const total = QUESTIONS.length
  const score = Math.round((correct / total) * 100)
  return { correct, total, score, passed: score >= 60 }
}
