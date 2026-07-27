// Каталог мер господдержки + движок подбора под профиль субъекта.
// Профиль: { sector, region, ageDays, rating, score, connectedServices }.

export const PROGRAMS = [
  {
    id: 'itpark',
    name: { uz: 'IT-park imtiyozlari', ru: 'Льготы IT-парка' },
    kind: { uz: 'Soliq imtiyozi', ru: 'Налоговая льгота' },
    desc: { uz: 'IT kompaniyalar uchun 0% foyda solig‘i va bojxona yengilliklari.', ru: 'Для IT-компаний: 0% налога на прибыль и таможенные льготы.' },
    sectors: ['it'], minScore: 0
  },
  {
    id: 'export',
    name: { uz: 'Eksportni qo‘llab-quvvatlash', ru: 'Поддержка экспорта' },
    kind: { uz: 'Subsidiya', ru: 'Субсидия' },
    desc: { uz: 'Logistika va sertifikatlash xarajatlarini qoplash, QQS 0%.', ru: 'Компенсация затрат на логистику и сертификацию, НДС 0%.' },
    sectors: ['export', 'manufacturing', 'agro', 'food'], minScore: 0
  },
  {
    id: 'agro_subsidy',
    name: { uz: 'Qishloq xo‘jaligi subsidiyasi', ru: 'Сельхозсубсидия' },
    kind: { uz: 'Subsidiya', ru: 'Субсидия' },
    desc: { uz: 'Urug‘, texnika va tomchilatib sug‘orish uchun subsidiya.', ru: 'Субсидия на семена, технику и капельное орошение.' },
    sectors: ['agro'], minScore: 0
  },
  {
    id: 'soft_loan',
    name: { uz: 'Imtiyozli mikrokredit', ru: 'Льготный микрокредит' },
    kind: { uz: 'Kredit', ru: 'Кредит' },
    desc: { uz: 'Past foizli kredit — yaxshi baholi bizneslar uchun.', ru: 'Кредит под низкий процент для бизнесов с хорошей оценкой.' },
    sectors: null, minScore: 650
  },
  {
    id: 'startup_grant',
    name: { uz: 'Boshlang‘ich grant', ru: 'Стартовый грант' },
    kind: { uz: 'Grant', ru: 'Грант' },
    desc: { uz: 'Yangi ochilgan bizneslar uchun qaytarilmas grant.', ru: 'Безвозвратный грант для недавно открытых бизнесов.' },
    sectors: null, minScore: 0, maxAgeDays: 180
  },
  {
    id: 'modernization',
    name: { uz: 'Ishlab chiqarishni modernizatsiya', ru: 'Модернизация производства' },
    kind: { uz: 'Kredit', ru: 'Кредит' },
    desc: { uz: 'Uskuna sotib olish uchun uzoq muddatli kredit.', ru: 'Долгосрочный кредит на покупку оборудования.' },
    sectors: ['manufacturing', 'construction'], minScore: 550
  },
  {
    id: 'tourism',
    name: { uz: 'Turizm va xizmatlarni rivojlantirish', ru: 'Развитие туризма и услуг' },
    kind: { uz: 'Subsidiya', ru: 'Субсидия' },
    desc: { uz: 'Mehmonxona, kafe va xizmat ko‘rsatish uchun qo‘llab-quvvatlash.', ru: 'Поддержка для гостиниц, кафе и сферы услуг.' },
    sectors: ['food', 'services'], minScore: 0
  },
  {
    id: 'employment',
    name: { uz: 'Bandlikni ta’minlash dasturi', ru: 'Программа обеспечения занятости' },
    kind: { uz: 'Subsidiya', ru: 'Субсидия' },
    desc: { uz: 'Yangi ish o‘rinlari yaratganlar uchun ish haqi subsidiyasi.', ru: 'Субсидия на зарплату тем, кто создаёт новые рабочие места.' },
    sectors: null, minScore: 0
  }
]

// Возвращает список подходящих программ с процентом соответствия и причинами.
export function matchPrograms(profile) {
  const { sector, ageDays = 9999, score = 500 } = profile || {}
  const out = []

  for (const p of PROGRAMS) {
    let match = 40 // базовая совместимость
    const reasons = [] // {uz, ru}

    // Соответствие по сектору
    if (p.sectors) {
      if (p.sectors.includes(sector)) {
        match += 40
        reasons.push({ uz: 'Sohangizga mos', ru: 'Подходит вашей отрасли' })
      } else {
        continue // сектор не подходит — программу не показываем
      }
    } else {
      match += 15
      reasons.push({ uz: 'Barcha sohalar uchun', ru: 'Для всех отраслей' })
    }

    // Порог по оценке бизнеса
    if (p.minScore) {
      if (score >= p.minScore) {
        match += 20
        reasons.push({ uz: 'Baholaringiz yetarli', ru: 'Ваша оценка достаточна' })
      } else {
        match -= 25
        reasons.push({ uz: `Baho ${p.minScore}+ bo‘lishi kerak`, ru: `Нужна оценка ${p.minScore}+` })
      }
    }

    // Возраст бизнеса (для грантов новичкам)
    if (p.maxAgeDays != null) {
      if (ageDays <= p.maxAgeDays) {
        match += 15
        reasons.push({ uz: 'Yangi biznes — mos keladi', ru: 'Новый бизнес — подходит' })
      } else {
        match -= 30
        reasons.push({ uz: 'Faqat yangi bizneslar uchun', ru: 'Только для новых бизнесов' })
      }
    }

    match = Math.max(5, Math.min(99, match))
    out.push({
      id: p.id, name: p.name, kind: p.kind, desc: p.desc, match, reasons
    })
  }

  return out.sort((a, b) => b.match - a.match)
}
