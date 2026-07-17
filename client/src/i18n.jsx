import { createContext, useContext, useState, useCallback } from 'react'

// Плоский словарь: ключ -> { uz, ru }.
const DICT = {
  'app.country': { uz: 'O‘zbekiston Respublikasi', ru: 'Республика Узбекистан' },
  'app.title': { uz: 'Yagona raqamli tadbirkorlik platformasi', ru: 'Единая цифровая платформа предпринимательства' },
  'app.short': { uz: 'YRTP', ru: 'ЕЦПП' },
  'app.operator': { uz: 'Iqtisodiyot va moliya vazirligi', ru: 'Министерство экономики и финансов' },

  'lang.uz': { uz: 'O‘zbekcha', ru: 'Узбекский' },
  'lang.ru': { uz: 'Ruscha', ru: 'Русский' },

  'nav.home': { uz: 'Bosh sahifa', ru: 'Главная' },
  'nav.register': { uz: 'Ro‘yxatdan o‘tish', ru: 'Регистрация бизнеса' },
  'nav.cabinet': { uz: 'Kabinet', ru: 'Кабинет' },
  'nav.services': { uz: 'Xizmatlar', ru: 'Услуги' },
  'nav.dashboard': { uz: 'Boshqaruv paneli', ru: 'Панель управления' },
  'nav.login': { uz: 'Kirish', ru: 'Вход' },
  'nav.logout': { uz: 'Chiqish', ru: 'Выход' },
  'nav.calculator': { uz: 'Loyiha tahlili', ru: 'Анализ проекта' },

  'calc.title': { uz: 'Investitsiya loyihasini baholash', ru: 'Оценка инвестиционного проекта' },
  'calc.subtitle': { uz: 'Jahon banki / ATB standartlari bo‘yicha ko‘rsatkichlar', ru: 'Показатели по стандартам Всемирного банка / АБР' },
  'calc.inputs': { uz: 'Kirish ma’lumotlari', ru: 'Исходные данные' },
  'calc.initial': { uz: 'Boshlang‘ich investitsiya (I₀)', ru: 'Начальные инвестиции (I₀)' },
  'calc.rate': { uz: 'Diskont stavkasi, %', ru: 'Ставка дисконтирования, %' },
  'calc.horizon': { uz: 'Loyiha muddati (yil)', ru: 'Срок проекта (лет)' },
  'calc.cashflows': { uz: 'Yillik pul oqimlari (CF)', ru: 'Годовые денежные потоки (CF)' },
  'calc.year': { uz: 'yil', ru: 'год' },
  'calc.results': { uz: 'Natijalar', ru: 'Результаты' },
  'calc.years': { uz: 'yil', ru: 'лет' },
  'calc.notPaid': { uz: 'qoplanmaydi', ru: 'не окупается' },

  'calc.m.npv': { uz: 'Sof joriy qiymat', ru: 'Чистая приведённая стоимость' },
  'calc.m.irr': { uz: 'Ichki daromadlilik normasi', ru: 'Внутренняя норма доходности' },
  'calc.m.pi': { uz: 'Rentabellik indeksi', ru: 'Индекс прибыльности' },
  'calc.m.pp': { uz: 'Oddiy qoplanish muddati', ru: 'Простой срок окупаемости' },
  'calc.m.dpp': { uz: 'Diskontlangan qoplanish', ru: 'Дисконт. срок окупаемости' },
  'calc.m.roi': { uz: 'Investitsiya rentabelligi', ru: 'Рентабельность инвестиций' },

  'calc.h.npv': { uz: 'NPV > 0 — loyiha foydali', ru: 'NPV > 0 — проект выгоден' },
  'calc.h.irr': { uz: 'IRR > diskont stavkasi', ru: 'IRR > ставки дисконтирования' },
  'calc.h.pi': { uz: 'PI > 1 — foydali', ru: 'PI > 1 — прибыльно' },
  'calc.h.pp': { uz: 'Qancha kam — shuncha yaxshi', ru: 'Чем меньше — тем лучше' },
  'calc.h.dpp': { uz: 'Diskont bilan qoplanish', ru: 'Окупаемость с учётом дисконта' },
  'calc.h.roi': { uz: 'ROI > 0 — daromadli', ru: 'ROI > 0 — доходно' },

  'calc.overall.good': { uz: 'Loyiha hayotiy va investitsiyabop', ru: 'Проект жизнеспособен и инвестиционно привлекателен' },
  'calc.overall.warn': { uz: 'Loyiha chegaraviy — ehtiyot bo‘ling', ru: 'Проект пограничный — требуется осторожность' },
  'calc.overall.bad': { uz: 'Loyiha investitsiyabop emas', ru: 'Проект инвестиционно непривлекателен' },

  'calc.be.title': { uz: 'Zararsizlik nuqtasi', ru: 'Точка безубыточности' },
  'calc.be.fixed': { uz: 'Doimiy xarajatlar', ru: 'Постоянные затраты' },
  'calc.be.price': { uz: 'Birlik narxi', ru: 'Цена за единицу' },
  'calc.be.variable': { uz: 'Birlik o‘zgaruvchan xarajati', ru: 'Переменные затраты на единицу' },
  'calc.be.result': { uz: 'Zararsizlik hajmi', ru: 'Объём безубыточности' },
  'calc.be.units': { uz: 'birlik', ru: 'ед.' },
  'calc.be.invalid': { uz: 'Narx > o‘zgaruvchan xarajat bo‘lishi kerak', ru: 'Цена должна быть больше переменных затрат' },

  'calc.wizardCta': { uz: 'Loyihani moliyaviy baholash (ixtiyoriy)', ru: 'Финансовая оценка проекта (необязательно)' },

  'calc.adv': { uz: 'Qo‘shimcha: WACC · CAPM · EIRR', ru: 'Дополнительно: WACC · CAPM · EIRR' },
  'calc.wacc.title': { uz: 'Diskont stavkasi (WACC)', ru: 'Ставка дисконтирования (WACC)' },
  'calc.wacc.equity': { uz: 'Xususiy kapital (E)', ru: 'Собственный капитал (E)' },
  'calc.wacc.debt': { uz: 'Qarz (D)', ru: 'Заёмный капитал (D)' },
  'calc.wacc.re': { uz: 'Kapital narxi rₑ, %', ru: 'Стоимость капитала rₑ, %' },
  'calc.wacc.rd': { uz: 'Qarz narxi r_d, %', ru: 'Стоимость долга r_d, %' },
  'calc.wacc.tax': { uz: 'Foyda solig‘i, %', ru: 'Налог на прибыль, %' },
  'calc.wacc.apply': { uz: 'Diskont stavkasi sifatida qo‘llash', ru: 'Применить как ставку дисконтирования' },
  'calc.capm.title': { uz: 'Kapital narxi (CAPM)', ru: 'Стоимость капитала (CAPM)' },
  'calc.capm.rf': { uz: 'Risksiz stavka R_f, %', ru: 'Безрисковая ставка R_f, %' },
  'calc.capm.beta': { uz: 'Beta (β)', ru: 'Бета (β)' },
  'calc.capm.rm': { uz: 'Bozor daromadi R_m, %', ru: 'Доходность рынка R_m, %' },
  'calc.capm.apply': { uz: 'rₑ ga qo‘llash', ru: 'Подставить в rₑ' },
  'calc.eirr.title': { uz: 'Iqtisodiy IRR (EIRR)', ru: 'Экономическая IRR (EIRR)' },
  'calc.eirr.desc': { uz: 'Davlat loyihalari uchun. Jahon banki chegarasi ≥ 12%', ru: 'Для госпроектов. Порог Всемирного банка ≥ 12%' },
  'calc.eirr.initial': { uz: 'Iqtisodiy xarajatlar (EC₀)', ru: 'Экономические затраты (EC₀)' },
  'calc.eirr.benefits': { uz: 'Iqtisodiy foyda (EB, yillik)', ru: 'Экономические выгоды (EB, по годам)' },
  'calc.eirr.result': { uz: 'EIRR', ru: 'EIRR' },

  'landing.title': { uz: 'Bir platforma — barcha davlat xizmatlari', ru: 'Одна платформа — все госуслуги' },
  'landing.desc': {
    uz: 'Tadbirkor davlat idoralariga emas, yagona raqamli platforma orqali xizmat oladi. G‘oyadan ro‘yxatdan o‘tishgacha — bir kunda.',
    ru: 'Предприниматель получает услуги не в отдельных ведомствах, а через единую цифровую платформу. От идеи до регистрации — за один день.'
  },
  'landing.cta': { uz: 'Boshlash', ru: 'Начать' },
  'landing.principles': { uz: 'Asosiy tamoyillar', ru: 'Ключевые принципы' },
  'landing.p1': { uz: 'One Stop Government — yagona oyna', ru: 'One Stop Government — единое окно' },
  'landing.p2': { uz: 'Once Only — ma’lumot bir marta', ru: 'Once Only — данные однократно' },
  'landing.p3': { uz: 'AI asosida qo‘llab-quvvatlash', ru: 'Поддержка на основе AI' },
  'landing.p4': { uz: 'Proaktiv davlat xizmatlari', ru: 'Проактивные госуслуги' },
  'landing.steps': { uz: 'Ro‘yxatdan o‘tish — 6 bosqich', ru: 'Регистрация — 6 этапов' },
  'landing.calc.title': { uz: 'Investitsiya loyihasini baholang', ru: 'Оцените инвестиционный проект' },
  'landing.calc.desc': {
    uz: 'NPV, IRR, PP, PI, ROI, WACC, CAPM, EIRR — 10 ta xalqaro ko‘rsatkich bo‘yicha loyihangizni bir formada hisoblang.',
    ru: 'Рассчитайте проект по 10 международным показателям: NPV, IRR, PP, PI, ROI, WACC, CAPM, EIRR — в одной форме.'
  },
  'landing.calc.cta': { uz: 'Kalkulyatorni ochish', ru: 'Открыть калькулятор' },

  'login.title': { uz: 'OneID orqali kirish', ru: 'Вход через OneID' },
  'login.pinfl': { uz: 'JSHSHIR (14 raqam)', ru: 'ПИНФЛ (14 цифр)' },
  'login.name': { uz: 'F.I.Sh.', ru: 'Ф.И.О.' },
  'login.submit': { uz: 'Kirish', ru: 'Войти' },
  'login.hint': { uz: 'Demo: istalgan 14 raqamli JSHSHIR', ru: 'Демо: любой 14-значный ПИНФЛ' },
  'login.demo': { uz: 'Demo hisoblar', ru: 'Демо-аккаунты' },

  'wizard.title': { uz: 'Yangi tadbirkor ochish', ru: 'Открытие нового бизнеса' },
  'wizard.s1': { uz: 'Ariza', ru: 'Заявка' },
  'wizard.s2': { uz: 'AI tahlil', ru: 'AI-анализ' },
  'wizard.s3': { uz: 'O‘qish', ru: 'Обучение' },
  'wizard.s4': { uz: 'Test', ru: 'Тест' },
  'wizard.s5': { uz: 'Sertifikat', ru: 'Сертификат' },
  'wizard.s6': { uz: 'Ro‘yxatga olish', ru: 'Регистрация' },

  'step.d1': { uz: 'Yagona platforma orqali ariza', ru: 'Заявка через единую платформу' },
  'step.d2': { uz: 'Biznes g‘oyaning AI tahlili', ru: 'AI-анализ бизнес-идеи' },
  'step.d3': { uz: 'Majburiy qisqa o‘quv (STP)', ru: 'Краткий обязательный курс (ТПП)' },
  'step.d4': { uz: 'Elektron test sinovi', ru: 'Электронное тестирование' },
  'step.d5': { uz: 'QR-kodli sertifikat', ru: 'Сертификат с QR-кодом' },
  'step.d6': { uz: 'Avtomatik ro‘yxatga olish', ru: 'Автоматическая регистрация' },

  'step1.idea': { uz: 'Biznes g‘oyangiz', ru: 'Ваша бизнес-идея' },
  'step1.ideaPh': { uz: 'Masalan: onlayn IT xizmatlari', ru: 'Например: онлайн IT-услуги' },
  'step1.region': { uz: 'Hudud', ru: 'Регион' },
  'step1.sector': { uz: 'Soha', ru: 'Сектор' },

  'step2.market': { uz: 'Bozor bahosi', ru: 'Рыночный балл' },
  'step2.risk': { uz: 'Risk darajasi', ru: 'Уровень риска' },
  'step2.model': { uz: 'Tavsiya etilgan model', ru: 'Рекомендованная модель' },
  'step2.tax': { uz: 'Soliq rejimi', ru: 'Налоговый режим' },
  'step2.steps': { uz: 'Boshlang‘ich qadamlar', ru: 'Стартовые шаги' },
  'risk.low': { uz: 'Past', ru: 'Низкий' },
  'risk.medium': { uz: 'O‘rta', ru: 'Средний' },
  'risk.high': { uz: 'Yuqori', ru: 'Высокий' },

  'step3.desc': { uz: 'Majburiy qisqa tadbirkorlik o‘quvi (STP)', ru: 'Обязательный краткий курс предпринимательства (ТПП)' },
  'step3.complete': { uz: 'O‘quvni yakunlash', ru: 'Завершить обучение' },
  'step3.hours': { uz: 'soat', ru: 'ч' },

  'step4.desc': { uz: 'Elektron test', ru: 'Электронный тест' },
  'step4.submit': { uz: 'Testni yuborish', ru: 'Отправить тест' },
  'step4.score': { uz: 'Natija', ru: 'Результат' },
  'step4.passed': { uz: 'Muvaffaqiyatli!', ru: 'Успешно пройдено!' },
  'step4.failed': { uz: 'O‘tmadingiz, qayta urinib ko‘ring', ru: 'Не пройдено, попробуйте снова' },

  'step5.desc': { uz: 'Tadbirkorlik sertifikati', ru: 'Сертификат предпринимателя' },
  'step5.issue': { uz: 'Sertifikat olish', ru: 'Получить сертификат' },
  'step5.number': { uz: 'Sertifikat raqami', ru: 'Номер сертификата' },

  'step6.desc': { uz: 'Avtomatik ro‘yxatga olish', ru: 'Автоматическая регистрация' },
  'step6.run': { uz: 'Ro‘yxatga olishni ishga tushirish', ru: 'Запустить регистрацию' },
  'step6.done': { uz: 'Tadbirkor muvaffaqiyatli tashkil etildi!', ru: 'Субъект успешно создан!' },
  'step6.toCabinet': { uz: 'Kabinetga o‘tish', ru: 'Перейти в кабинет' },

  'ent.name': { uz: 'Nomi', ru: 'Наименование' },
  'ent.tin': { uz: 'STIR (INN)', ru: 'ИНН (СТИР)' },
  'ent.bank': { uz: 'Bank hisob raqami', ru: 'Банковский счёт' },
  'ent.stat': { uz: 'Statistika kodi', ru: 'Статкод' },
  'ent.eds': { uz: 'ERI seriyasi', ru: 'ЭЦП (серия)' },

  'cabinet.title': { uz: 'Tadbirkor kabineti', ru: 'Кабинет предпринимателя' },
  'cabinet.noEnt': { uz: 'Sizda hali ro‘yxatdan o‘tgan biznes yo‘q.', ru: 'У вас пока нет зарегистрированного бизнеса.' },
  'cabinet.scoring': { uz: 'AI skoring', ru: 'AI-скоринг' },
  'cabinet.rating': { uz: 'Reyting', ru: 'Рейтинг' },
  'cabinet.risk': { uz: 'Risk indeksi', ru: 'Индекс риска' },
  'cabinet.score': { uz: 'Ball', ru: 'Балл' },

  'services.title': { uz: 'Avtomatik davlat xizmatlari', ru: 'Автоматические госуслуги' },
  'services.connected': { uz: 'Ulangan', ru: 'Подключено' },
  'services.pending': { uz: 'Kutilmoqda', ru: 'Ожидает' },

  'dash.title': { uz: 'Boshqaruv paneli', ru: 'Панель управления' },
  'dash.enterprises': { uz: 'Tadbirkorlar', ru: 'Субъектов' },
  'dash.applications': { uz: 'Arizalar', ru: 'Заявок' },
  'dash.services': { uz: 'Ulangan xizmatlar', ru: 'Подключено услуг' },
  'dash.avgDays': { uz: 'O‘rtacha muddat (kun)', ru: 'Средний срок (дней)' },
  'dash.bySector': { uz: 'Sohalar bo‘yicha', ru: 'По секторам' },
  'dash.byRegion': { uz: 'Hududlar bo‘yicha', ru: 'По регионам' },
  'dash.ratings': { uz: 'Reytinglar taqsimoti', ru: 'Распределение рейтингов' },
  'dash.kpi': { uz: 'Maqsadli ko‘rsatkichlar', ru: 'Целевые показатели' },
  'dash.before': { uz: 'Ilgari', ru: 'Было' },
  'dash.now': { uz: 'Hozir', ru: 'Стало' },

  'chat.title': { uz: 'AI biznes-maslahatchi', ru: 'AI бизнес-консультант' },
  'chat.ph': { uz: 'Savol yozing…', ru: 'Задайте вопрос…' },
  'chat.send': { uz: 'Yuborish', ru: 'Отправить' },

  'common.next': { uz: 'Keyingi', ru: 'Далее' },
  'common.back': { uz: 'Orqaga', ru: 'Назад' },
  'common.loading': { uz: 'Yuklanmoqda…', ru: 'Загрузка…' },
  'common.run': { uz: 'Ishga tushirish', ru: 'Запустить' }
}

// Секторы и регионы (bilingual опции для форм).
export const SECTORS = [
  { value: 'it', uz: 'IT / raqamli', ru: 'IT / цифровые' },
  { value: 'retail', uz: 'Savdo', ru: 'Торговля' },
  { value: 'agro', uz: 'Qishloq xo‘jaligi', ru: 'Сельское хозяйство' },
  { value: 'manufacturing', uz: 'Ishlab chiqarish', ru: 'Производство' },
  { value: 'services', uz: 'Xizmatlar', ru: 'Услуги' },
  { value: 'food', uz: 'Umumiy ovqatlanish', ru: 'Общепит' },
  { value: 'construction', uz: 'Qurilish', ru: 'Строительство' },
  { value: 'export', uz: 'Eksport', ru: 'Экспорт' }
]

export const REGIONS = [
  'Toshkent', 'Toshkent viloyati', 'Samarqand', 'Buxoro', 'Andijon',
  'Farg‘ona', 'Namangan', 'Xorazm', 'Qashqadaryo', 'Surxondaryo',
  'Jizzax', 'Sirdaryo', 'Navoiy', 'Qoraqalpog‘iston'
]

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'uz')
  const change = useCallback((l) => {
    setLang(l)
    localStorage.setItem('lang', l)
  }, [])
  return <LangContext.Provider value={{ lang, setLang: change }}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}

// Хук перевода: t('key'). Также умеет брать {uz, ru}-объект: tObj(obj).
export function useT() {
  const { lang } = useLang()
  const t = useCallback((key) => {
    const entry = DICT[key]
    if (!entry) return key
    return entry[lang] || entry.ru || key
  }, [lang])
  const tObj = useCallback((obj) => {
    if (!obj) return ''
    return obj[lang] || obj.ru || obj.uz || ''
  }, [lang])
  return { t, tObj, lang }
}
