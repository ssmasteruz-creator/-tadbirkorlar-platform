import { createContext, useContext, useState, useCallback } from 'react'

// Плоский словарь: ключ -> { uz, ru }.
const DICT = {
  'app.country': { uz: 'O‘zbekiston Respublikasi', ru: 'Республика Узбекистан' },
  'app.title': { uz: 'Yagona ko‘makchi — raqamli tadbirkorlik platformasi', ru: 'Единый помощник — цифровая платформа предпринимательства' },
  'app.short': { uz: 'Yagona ko‘makchi', ru: 'Единый помощник' },
  'app.operator': { uz: 'Iqtisodiyot va moliya vazirligi', ru: 'Министерство экономики и финансов' },

  'lang.uz': { uz: 'O‘zbekcha', ru: 'Узбекский' },
  'lang.ru': { uz: 'Ruscha', ru: 'Русский' },

  'nav.home': { uz: 'Bosh sahifa', ru: 'Главная' },
  'nav.register': { uz: 'Biznes ochish', ru: 'Открыть бизнес' },
  'nav.cabinet': { uz: 'Mening biznesim', ru: 'Мой бизнес' },
  'nav.services': { uz: 'Xizmatlar', ru: 'Услуги' },
  'nav.dashboard': { uz: 'Boshqaruv paneli', ru: 'Панель управления' },
  'nav.login': { uz: 'Kirish', ru: 'Вход' },
  'nav.logout': { uz: 'Chiqish', ru: 'Выход' },
  'nav.calculator': { uz: 'Hisob-kitob', ru: 'Расчёт проекта' },
  'nav.about': { uz: 'Loyiha haqida', ru: 'О проекте' },
  'nav.registry': { uz: 'Reestr', ru: 'Реестр' },

  // Публичный реестр
  'reg.title': { uz: 'Ochiq biznes reestri', ru: 'Открытый реестр бизнеса' },
  'reg.subtitle': { uz: 'Har qanday tadbirkorni STIR yoki nom bo‘yicha tekshiring', ru: 'Проверьте любой бизнес по ИНН или названию' },
  'reg.search': { uz: 'Nomi yoki STIR bo‘yicha qidirish', ru: 'Поиск по названию или ИНН' },
  'reg.total': { uz: 'Reestrda jami', ru: 'Всего в реестре' },
  'reg.name': { uz: 'Nomi', ru: 'Наименование' },
  'reg.tin': { uz: 'STIR', ru: 'ИНН' },
  'reg.region': { uz: 'Hudud', ru: 'Регион' },
  'reg.sector': { uz: 'Soha', ru: 'Отрасль' },
  'reg.date': { uz: 'Ro‘yxat sanasi', ru: 'Дата регистрации' },
  'reg.empty': { uz: 'Hech narsa topilmadi', ru: 'Ничего не найдено' },
  'reg.verify': { uz: 'Sertifikatni tekshirish', ru: 'Проверка сертификата' },
  'reg.verifyPh': { uz: 'Sertifikat raqami (CERT-…)', ru: 'Номер сертификата (CERT-…)' },
  'reg.verifyBtn': { uz: 'Tekshirish', ru: 'Проверить' },
  'reg.valid': { uz: 'Sertifikat haqiqiy', ru: 'Сертификат действителен' },
  'reg.invalid': { uz: 'Sertifikat topilmadi', ru: 'Сертификат не найден' },
  'reg.status': { uz: 'Faoliyat yuritmoqda', ru: 'Действующий' },

  // Оценка услуг
  'rate.title': { uz: 'Xizmatni baholang', ru: 'Оцените услугу' },
  'rate.saved': { uz: 'Rahmat! Bahoyingiz saqlandi', ru: 'Спасибо! Ваша оценка сохранена' },
  'rate.your': { uz: 'Sizning bahoyingiz', ru: 'Ваша оценка' },

  // E-советник
  'adv.title': { uz: 'Keyingi qadamlar', ru: 'Что делать дальше' },
  'adv.subtitle': { uz: 'Biznesingiz uchun shaxsiy tavsiyalar', ru: 'Персональные рекомендации для вашего бизнеса' },
  'adv.go': { uz: 'O‘tish', ru: 'Перейти' },
  'adv.type.grant': { uz: 'Yordam', ru: 'Поддержка' },
  'adv.type.license': { uz: 'Litsenziya', ru: 'Лицензия' },
  'adv.type.action': { uz: 'Harakat', ru: 'Действие' },

  // AI бизнес-план
  'plan.title': { uz: 'Biznes-reja', ru: 'Бизнес-план' },
  'plan.cabinet': { uz: 'AI biznes-reja', ru: 'AI бизнес-план' },
  'plan.generating': { uz: 'Biznes-reja tayyorlanmoqda…', ru: 'Готовим бизнес-план…' },
  'plan.byRules': { uz: 'Namuna asosida', ru: 'На основе шаблона' },
  'plan.s.summary': { uz: 'Loyiha mohiyati', ru: 'Суть проекта' },
  'plan.s.market': { uz: 'Bozor tahlili', ru: 'Анализ рынка' },
  'plan.s.model': { uz: 'Biznes model', ru: 'Бизнес-модель' },
  'plan.s.finance': { uz: 'Moliyaviy reja', ru: 'Финансовый план' },
  'plan.s.risks': { uz: 'Risklar va choralar', ru: 'Риски и меры' },
  'plan.s.year': { uz: 'Birinchi yil rejasi', ru: 'План на первый год' },

  // Бенчмарк отрасли
  'bm.title': { uz: 'Sohangizdagi o‘rningiz', ru: 'Ваше место в отрасли' },
  'bm.top': { uz: 'Sohada eng yaxshi', ru: 'Лучшие в отрасли' },
  'bm.you': { uz: 'Siz', ru: 'Вы' },
  'bm.avg': { uz: 'Soha o‘rtachasi', ru: 'Среднее по отрасли' },
  'bm.score': { uz: 'Baho', ru: 'Оценка' },
  'bm.connected': { uz: 'Ulangan xizmatlar', ru: 'Подключено услуг' },
  'bm.aboveAvg': { uz: 'O‘rtachadan yuqori', ru: 'Выше среднего' },
  'bm.belowAvg': { uz: 'O‘rtachadan past', ru: 'Ниже среднего' },
  'bm.count': { uz: 'sohada', ru: 'в отрасли' },

  // Календарь и уведомления
  'cal.title': { uz: 'Yaqin muddatlar', ru: 'Ближайшие сроки' },
  'cal.notif': { uz: 'Bildirishnomalar', ru: 'Уведомления' },
  'cal.daysLeft': { uz: 'kun qoldi', ru: 'дн. осталось' },
  'cal.due': { uz: 'muddat', ru: 'срок' },

  'about.hero': { uz: 'Yagona ko‘makchi — tadbirkor uchun raqamli davlat', ru: 'Единый помощник — цифровое государство для предпринимателя' },
  'about.lead': {
    uz: 'Idoralarni bir platformaga birlashtiramiz: fuqaro biznesni bir kunda, bir joyda ochadi. Davlat organlari orasidagi ma’lumot almashinuvi to‘liq avtomatik.',
    ru: 'Объединяем ведомства в одну платформу: гражданин открывает бизнес за один день в одном месте. Обмен данными между госорганами полностью автоматический.'
  },
  'about.problem.t': { uz: 'Muammo', ru: 'Проблема' },
  'about.problem.d': {
    uz: 'Bugun tadbirkor 10–15 idoraga alohida murojaat qiladi, bir xil hujjatni qayta-qayta topshiradi, rux­satnomalarni haftalab kutadi. Bu vaqt va pul.',
    ru: 'Сегодня предприниматель обращается в 10–15 ведомств по отдельности, повторно подаёт одни и те же документы, неделями ждёт разрешений. Это время и деньги.'
  },
  'about.solution.t': { uz: 'Yechim', ru: 'Решение' },
  'about.solution.d': {
    uz: 'Yagona raqamli platforma: bir marta ma’lumot, avtomatik ro‘yxatga olish, proaktiv xizmatlar va sun’iy intellekt yordami.',
    ru: 'Единая цифровая платформа: данные однократно, автоматическая регистрация, проактивные услуги и помощь искусственного интеллекта.'
  },
  'about.kpi.t': { uz: 'Kutilayotgan natija', ru: 'Ожидаемый результат' },
  'about.k1.b': { uz: '10–15 kun', ru: '10–15 дней' }, 'about.k1.a': { uz: '1 kun', ru: '1 день' }, 'about.k1.l': { uz: 'Biznes ochish muddati', ru: 'Срок открытия бизнеса' },
  'about.k2.b': { uz: '10–15', ru: '10–15' }, 'about.k2.a': { uz: '1', ru: '1' }, 'about.k2.l': { uz: 'Murojaatlar soni', ru: 'Число обращений' },
  'about.k3.b': { uz: 'reaktiv', ru: 'реактивные' }, 'about.k3.a': { uz: 'proaktiv', ru: 'проактивные' }, 'about.k3.l': { uz: 'Davlat xizmatlari', ru: 'Госуслуги' },
  'about.k4.b': { uz: 'cheklangan', ru: 'ограниченный' }, 'about.k4.a': { uz: '100%', ru: '100%' }, 'about.k4.l': { uz: 'Avtomatik almashinuv', ru: 'Автообмен данными' },
  'about.how.t': { uz: 'Qanday ishlaydi', ru: 'Как это работает' },
  'about.feat.t': { uz: 'Platforma imkoniyatlari', ru: 'Возможности платформы' },
  'about.f1': { uz: 'AI biznes yordamchisi va tahlil', ru: 'AI-помощник и анализ бизнеса' },
  'about.f2': { uz: '13 idora bilan avtomatik integratsiya', ru: 'Автоинтеграция с 13 ведомствами' },
  'about.f3': { uz: 'Loyiha kalkulyatori (10 ko‘rsatkich)', ru: 'Калькулятор проекта (10 показателей)' },
  'about.f4': { uz: 'Proaktiv davlat xizmatlari', ru: 'Проактивные госуслуги' },
  'about.f5': { uz: 'Davlat yordamini aqlli tanlash', ru: 'Умный подбор господдержки' },
  'about.f6': { uz: 'Real vaqtli boshqaruv paneli', ru: 'Панель управления в реальном времени' },
  'about.arch.t': { uz: 'Arxitektura', ru: 'Архитектура' },
  'about.cta': { uz: 'Platformani sinab ko‘rish', ru: 'Попробовать платформу' },

  'calc.title': { uz: 'Loyihangizni hisoblab ko‘ring', ru: 'Рассчитайте свой проект' },
  'calc.subtitle': { uz: 'Foyda bo‘ladimi va pul qachon qaytadi — tushunarli qilib ko‘rsatamiz', ru: 'Будет ли прибыль и когда вернутся деньги — покажем понятно' },
  'calc.inputs': { uz: 'Raqamlaringizni kiriting', ru: 'Введите свои цифры' },
  'calc.initial': { uz: 'Boshlanishiga qancha pul kerak', ru: 'Сколько денег нужно на старте' },
  'calc.rate': { uz: 'Yillik foiz (bank foizi), %', ru: 'Годовой процент (ставка банка), %' },
  'calc.horizon': { uz: 'Necha yilga rejalashtiryapsiz', ru: 'На сколько лет планируете' },
  'calc.cashflows': { uz: 'Har yili qancha sof daromad kutyapsiz', ru: 'Сколько чистого дохода ждёте каждый год' },
  'calc.year': { uz: 'yil', ru: 'год' },
  'calc.results': { uz: 'Natijalar', ru: 'Результаты' },
  'calc.years': { uz: 'yil', ru: 'лет' },
  'calc.notPaid': { uz: 'qaytmaydi', ru: 'не вернутся' },

  'calc.m.npv': { uz: 'Sof foyda (bugungi pulda)', ru: 'Чистая прибыль (в сегодняшних деньгах)' },
  'calc.m.irr': { uz: 'Loyiha daromadliligi', ru: 'Доходность проекта' },
  'calc.m.pi': { uz: 'Har 1 so‘mdan qaytadigan pul', ru: 'Сколько вернётся с каждого вложенного сума' },
  'calc.m.pp': { uz: 'Pul qachon qaytadi', ru: 'Когда вернутся вложения' },
  'calc.m.dpp': { uz: 'Bank foizi hisobga olinsa', ru: 'С учётом банковского процента' },
  'calc.m.roi': { uz: 'Foyda foizi', ru: 'Процент прибыли' },

  'calc.h.npv': { uz: 'Musbat bo‘lsa — foyda bor', ru: 'Если больше нуля — прибыль есть' },
  'calc.h.irr': { uz: 'Bank foizidan yuqori bo‘lsin', ru: 'Должна быть выше процента банка' },
  'calc.h.pi': { uz: '1 dan katta bo‘lsa — foydali', ru: 'Больше 1 — выгодно' },
  'calc.h.pp': { uz: 'Qancha tez — shuncha yaxshi', ru: 'Чем быстрее — тем лучше' },
  'calc.h.dpp': { uz: 'Haqiqiy qaytish muddati', ru: 'Более честный срок возврата' },
  'calc.h.roi': { uz: 'Noldan yuqori bo‘lsin', ru: 'Должен быть больше нуля' },

  'calc.overall.good': { uz: 'Loyiha foydali — boshlash mumkin', ru: 'Проект прибыльный — можно начинать' },
  'calc.overall.warn': { uz: 'Chegarada — raqamlarni qayta ko‘ring', ru: 'На грани — стоит пересмотреть цифры' },
  'calc.overall.bad': { uz: 'Bu holda loyiha zarar keltiradi', ru: 'В таком виде проект принесёт убыток' },

  'calc.be.title': { uz: 'Zarar ko‘rmaslik uchun qancha sotish kerak', ru: 'Сколько нужно продать, чтобы не быть в минусе' },
  'calc.be.fixed': { uz: 'Oylik doimiy xarajat (ijara, maosh)', ru: 'Постоянные расходы (аренда, зарплата)' },
  'calc.be.price': { uz: 'Bitta mahsulot narxi', ru: 'Цена одного товара' },
  'calc.be.variable': { uz: 'Bitta mahsulotning tannarxi', ru: 'Себестоимость одного товара' },
  'calc.be.result': { uz: 'Sotish kerak', ru: 'Нужно продать' },
  'calc.be.units': { uz: 'dona', ru: 'шт.' },
  'calc.be.invalid': { uz: 'Narx tannarxdan yuqori bo‘lishi kerak', ru: 'Цена должна быть выше себестоимости' },

  'calc.wizardCta': { uz: 'Loyihani hisoblab ko‘rish (ixtiyoriy)', ru: 'Посчитать проект (по желанию)' },

  'calc.adv': { uz: 'Qo‘shimcha hisob-kitoblar (tajribalilar uchun)', ru: 'Дополнительные расчёты (для опытных)' },
  'calc.wacc.title': { uz: 'Foiz stavkasini hisoblash (WACC)', ru: 'Расчёт процентной ставки (WACC)' },
  'calc.wacc.equity': { uz: 'O‘z pulingiz', ru: 'Свои деньги' },
  'calc.wacc.debt': { uz: 'Bank krediti', ru: 'Кредит банка' },
  'calc.wacc.re': { uz: 'O‘z pulingizdan kutilgan foiz, %', ru: 'Ожидаемый процент на свои деньги, %' },
  'calc.wacc.rd': { uz: 'Kredit foizi, %', ru: 'Процент по кредиту, %' },
  'calc.wacc.tax': { uz: 'Foyda solig‘i, %', ru: 'Налог на прибыль, %' },
  'calc.wacc.apply': { uz: 'Shu foizni ishlatish', ru: 'Использовать эту ставку' },
  'calc.capm.title': { uz: 'O‘z pulingizdan kutilgan foiz (CAPM)', ru: 'Ожидаемый процент на свои деньги (CAPM)' },
  'calc.capm.rf': { uz: 'Xavfsiz foiz (davlat obligatsiyasi), %', ru: 'Безопасный процент (гособлигации), %' },
  'calc.capm.beta': { uz: 'Soha xavflilik koeffitsienti (β)', ru: 'Коэффициент риска отрасли (β)' },
  'calc.capm.rm': { uz: 'Bozorning o‘rtacha daromadi, %', ru: 'Средняя доходность рынка, %' },
  'calc.capm.apply': { uz: 'Yuqoriga qo‘yish', ru: 'Подставить выше' },
  'calc.eirr.title': { uz: 'Davlat loyihalari daromadliligi (EIRR)', ru: 'Доходность для госпроектов (EIRR)' },
  'calc.eirr.desc': { uz: 'Davlat loyihalari uchun. 12% dan yuqori bo‘lsa — ma’qullanadi', ru: 'Для государственных проектов. Выше 12% — проект одобряют' },
  'calc.eirr.initial': { uz: 'Davlat xarajati', ru: 'Затраты государства' },
  'calc.eirr.benefits': { uz: 'Jamiyatga foyda (yillik)', ru: 'Польза для общества (по годам)' },
  'calc.eirr.result': { uz: 'EIRR', ru: 'EIRR' },

  'landing.title': { uz: 'Biznes ochish — oson va bir kunda', ru: 'Открыть бизнес — просто и за один день' },
  'landing.desc': {
    uz: 'Idoralarga yugurish shart emas. Hammasini shu yerda qilasiz: g‘oyadan biznes ochilgunga qadar. Biz yo‘l-yo‘riq ko‘rsatamiz.',
    ru: 'Не нужно ходить по инстанциям. Всё делается здесь: от идеи до открытого бизнеса. Мы подскажем на каждом шаге.'
  },
  'landing.cta': { uz: 'Boshlash', ru: 'Начать' },
  'landing.principles': { uz: 'Biz nimada yordam beramiz', ru: 'Чем мы помогаем' },
  'landing.p1': { uz: 'Barcha xizmatlar bitta joyda', ru: 'Все услуги в одном месте' },
  'landing.p2': { uz: 'Hujjatlarni faqat bir marta berasiz', ru: 'Документы подаёте только один раз' },
  'landing.p3': { uz: 'Aqlli yordamchi maslahat beradi', ru: 'Умный помощник даёт советы' },
  'landing.p4': { uz: 'Kerakli xizmatlar o‘zi ulanadi', ru: 'Нужные услуги подключаются сами' },
  'landing.steps': { uz: 'Qanday ishlaydi — 6 qadam', ru: 'Как это работает — 6 шагов' },
  'landing.calc.title': { uz: 'Loyihangiz foyda keltiradimi?', ru: 'Будет ли ваш проект прибыльным?' },
  'landing.calc.desc': {
    uz: 'Raqamlaringizni kiriting — foyda, pul qachon qaytishi va risklarni tushunarli qilib ko‘rsatamiz.',
    ru: 'Введите свои цифры — понятно покажем прибыль, когда вернутся вложения и какие есть риски.'
  },
  'landing.calc.cta': { uz: 'Hisoblab ko‘rish', ru: 'Рассчитать' },

  'login.title': { uz: 'OneID orqali kirish', ru: 'Вход через OneID' },
  'login.pinfl': { uz: 'JSHSHIR (14 raqam)', ru: 'ПИНФЛ (14 цифр)' },
  'login.name': { uz: 'F.I.Sh.', ru: 'Ф.И.О.' },
  'login.submit': { uz: 'Kirish', ru: 'Войти' },
  'login.hint': { uz: 'Demo: istalgan 14 raqamli JSHSHIR', ru: 'Демо: любой 14-значный ПИНФЛ' },
  'login.demo': { uz: 'Demo hisoblar', ru: 'Демо-аккаунты' },

  'wizard.title': { uz: 'Biznesingizni ochamiz', ru: 'Открываем ваш бизнес' },
  'wizard.s1': { uz: 'G‘oya', ru: 'Идея' },
  'wizard.s2': { uz: 'Tekshiruv', ru: 'Проверка' },
  'wizard.s3': { uz: 'O‘qish', ru: 'Обучение' },
  'wizard.s4': { uz: 'Test', ru: 'Тест' },
  'wizard.s5': { uz: 'Guvohnoma', ru: 'Свидетельство' },
  'wizard.s6': { uz: 'Ochish', ru: 'Открытие' },

  'step.d1': { uz: 'G‘oyangizni qisqacha yozasiz', ru: 'Коротко описываете свою идею' },
  'step.d2': { uz: 'Yordamchi g‘oyangizni baholaydi', ru: 'Помощник оценивает вашу идею' },
  'step.d3': { uz: 'Qisqa kurs: soliq, hisob, savdo', ru: 'Короткий курс: налоги, учёт, продажи' },
  'step.d4': { uz: 'Kichik test topshirasiz', ru: 'Проходите небольшой тест' },
  'step.d5': { uz: 'QR-kodli guvohnoma olasiz', ru: 'Получаете свидетельство с QR-кодом' },
  'step.d6': { uz: 'Hammasi o‘zi rasmiylashtiriladi', ru: 'Всё оформляется автоматически' },

  'step1.idea': { uz: 'Biznes g‘oyangiz', ru: 'Ваша бизнес-идея' },
  'step1.ideaPh': { uz: 'Masalan: onlayn IT xizmatlari', ru: 'Например: онлайн IT-услуги' },
  'step1.region': { uz: 'Hudud', ru: 'Регион' },
  'step1.sector': { uz: 'Soha', ru: 'Сектор' },

  'step2.market': { uz: 'Bozorda imkoniyat', ru: 'Спрос на рынке' },
  'step2.risk': { uz: 'Risk darajasi', ru: 'Насколько рискованно' },
  'step2.model': { uz: 'Sizga mos shakl', ru: 'Подходящая вам форма' },
  'step2.tax': { uz: 'Soliq turi', ru: 'Какой налог платить' },
  'step2.steps': { uz: 'Nimadan boshlash kerak', ru: 'С чего начать' },
  'risk.low': { uz: 'Past', ru: 'Низкий' },
  'risk.medium': { uz: 'O‘rta', ru: 'Средний' },
  'risk.high': { uz: 'Yuqori', ru: 'Высокий' },

  'step3.desc': { uz: 'Qisqa kurs — biznes uchun kerakli asoslar', ru: 'Короткий курс — нужные основы для бизнеса' },
  'step3.complete': { uz: 'O‘quvni yakunlash', ru: 'Завершить обучение' },
  'step3.hours': { uz: 'soat', ru: 'ч' },

  'step4.desc': { uz: 'Elektron test', ru: 'Электронный тест' },
  'step4.submit': { uz: 'Testni yuborish', ru: 'Отправить тест' },
  'step4.score': { uz: 'Natija', ru: 'Результат' },
  'step4.passed': { uz: 'Muvaffaqiyatli!', ru: 'Успешно пройдено!' },
  'step4.failed': { uz: 'O‘tmadingiz, qayta urinib ko‘ring', ru: 'Не пройдено, попробуйте снова' },

  'step5.desc': { uz: 'Tadbirkorlik guvohnomasi', ru: 'Свидетельство предпринимателя' },
  'step5.issue': { uz: 'Guvohnoma olish', ru: 'Получить свидетельство' },
  'step5.number': { uz: 'Guvohnoma raqami', ru: 'Номер свидетельства' },

  'step6.desc': { uz: 'Hujjatlar o‘zi rasmiylashtiriladi', ru: 'Документы оформляются автоматически' },
  'step6.run': { uz: 'Biznesni ochish', ru: 'Открыть бизнес' },
  'step6.done': { uz: 'Tabriklaymiz! Biznesingiz ochildi', ru: 'Поздравляем! Ваш бизнес открыт' },
  'step6.toCabinet': { uz: 'Kabinetga o‘tish', ru: 'Перейти в кабинет' },

  'ent.name': { uz: 'Nomi', ru: 'Наименование' },
  'ent.tin': { uz: 'STIR (INN)', ru: 'ИНН (СТИР)' },
  'ent.bank': { uz: 'Bank hisob raqami', ru: 'Банковский счёт' },
  'ent.stat': { uz: 'Statistika kodi', ru: 'Статкод' },
  'ent.eds': { uz: 'ERI seriyasi', ru: 'ЭЦП (серия)' },

  'cabinet.title': { uz: 'Mening biznesim', ru: 'Мой бизнес' },
  'cabinet.noEnt': { uz: 'Sizda hali ochilgan biznes yo‘q.', ru: 'У вас пока нет открытого бизнеса.' },
  'cabinet.scoring': { uz: 'Biznesingiz bahosi', ru: 'Оценка вашего бизнеса' },
  'cabinet.rating': { uz: 'Baho', ru: 'Оценка' },
  'cabinet.risk': { uz: 'Risk darajasi', ru: 'Уровень риска' },
  'cabinet.score': { uz: 'Ball', ru: 'Балл' },

  'services.title': { uz: 'Sizga ulangan xizmatlar', ru: 'Подключённые вам услуги' },
  'services.connected': { uz: 'Ulangan', ru: 'Подключено' },
  'services.pending': { uz: 'Kutilmoqda', ru: 'Ожидает' },

  'dash.title': { uz: 'Boshqaruv paneli', ru: 'Панель управления' },
  'dash.enterprises': { uz: 'Tadbirkorlar', ru: 'Субъектов' },
  'dash.applications': { uz: 'Arizalar', ru: 'Заявок' },
  'dash.services': { uz: 'Ulangan xizmatlar', ru: 'Подключено услуг' },
  'dash.avgDays': { uz: 'O‘rtacha muddat (kun)', ru: 'Средний срок (дней)' },
  'dash.bySector': { uz: 'Sohalar bo‘yicha', ru: 'По секторам' },
  'dash.byRegion': { uz: 'Hududlar bo‘yicha', ru: 'По регионам' },
  'dash.ratings': { uz: 'Baholar taqsimoti', ru: 'Распределение оценок' },
  'dash.dynamics': { uz: 'Ochilgan bizneslar dinamikasi', ru: 'Динамика открытия бизнесов' },
  'dash.last12': { uz: 'so‘nggi 12 oy', ru: 'последние 12 месяцев' },
  'dash.topSector': { uz: 'Yetakchi soha', ru: 'Ведущая отрасль' },
  'dash.kpi': { uz: 'Maqsadli ko‘rsatkichlar', ru: 'Целевые показатели' },
  'dash.before': { uz: 'Ilgari', ru: 'Было' },
  'dash.now': { uz: 'Hozir', ru: 'Стало' },
  'dash.map': { uz: 'Hududlar xaritasi', ru: 'Карта регионов' },
  'dash.effect': { uz: 'Iqtisodiy samara', ru: 'Экономический эффект' },
  'dash.satisfaction': { uz: 'Qoniqish indeksi', ru: 'Индекс удовлетворённости' },
  'dash.satisfactionSub': { uz: 'xizmat baholari asosida', ru: 'по оценкам услуг' },
  'dash.jobs': { uz: 'Ish o‘rinlari (taxminan)', ru: 'Рабочих мест (оценка)' },
  'dash.taxes': { uz: 'Yillik soliq (taxminan)', ru: 'Налоги в год (оценка)' },
  'dash.turnover': { uz: 'Yillik aylanma (taxminan)', ru: 'Оборот в год (оценка)' },
  'dash.bln': { uz: 'mlrd so‘m', ru: 'млрд сум' },
  'dash.allRegions': { uz: 'Barcha hududlar', ru: 'Все регионы' },
  'dash.report': { uz: 'Hisobot (PDF)', ru: 'Отчёт (PDF)' },

  // Кабинет госоргана — монитор интеграций
  'nav.agencies': { uz: 'Integratsiya', ru: 'Интеграция' },
  'ag.title': { uz: 'Idoralararo integratsiya', ru: 'Межведомственная интеграция' },
  'ag.subtitle': { uz: '13 idora bilan real vaqtda ma’lumot almashinuvi', ru: 'Обмен данными с 13 ведомствами в реальном времени' },
  'ag.online': { uz: 'Ulangan', ru: 'Онлайн' },
  'ag.exchanges': { uz: 'Bugungi almashinuvlar', ru: 'Обменов сегодня' },
  'ag.autoShare': { uz: 'Avtomatik almashinuv', ru: 'Автообмен' },
  'ag.status.online': { uz: 'Ishlamoqda', ru: 'Работает' },
  'ag.status.degraded': { uz: 'Sekin', ru: 'Замедлен' },
  'ag.response': { uz: 'javob', ru: 'ответ' },
  'ag.queue': { uz: 'navbat', ru: 'очередь' },
  'ag.reqToday': { uz: 'so‘rov/kun', ru: 'запр./день' },
  'ag.feed': { uz: 'Ma’lumot almashinuvi jonli lentasi', ru: 'Живая лента обмена данными' },
  'ag.loggedAs': { uz: 'Siz kirdingiz', ru: 'Вы вошли как' },

  // Подбор господдержки
  'sup.title': { uz: 'Sizga mos davlat yordami', ru: 'Подходящая вам господдержка' },
  'sup.match': { uz: 'moslik', ru: 'соответствие' },
  'sup.apply': { uz: 'Ariza berish', ru: 'Подать заявку' },
  'sup.empty': { uz: 'Hozircha mos dastur topilmadi', ru: 'Подходящих программ пока не найдено' },

  'tour.start': { uz: 'Demo: avtomatik ko‘rsatish', ru: 'Демо: показать автоматически' },
  'tour.running': { uz: 'Ko‘rsatilmoqda…', ru: 'Идёт показ…' },
  'tour.hint': { uz: 'Demo rejimi: barcha 6 qadam avtomatik bajarilmoqda', ru: 'Демо-режим: все 6 шагов выполняются автоматически' },

  'calc.save': { uz: 'Hisobni saqlash', ru: 'Сохранить расчёт' },
  'calc.saved': { uz: 'Saqlandi', ru: 'Сохранено' },
  'calc.namePh': { uz: 'Loyiha nomi', ru: 'Название проекта' },
  'calc.history': { uz: 'Saqlangan hisob-kitoblar', ru: 'Сохранённые расчёты' },
  'calc.historyEmpty': { uz: 'Hali saqlangan hisob yo‘q', ru: 'Пока нет сохранённых расчётов' },
  'calc.load': { uz: 'Ochish', ru: 'Открыть' },
  'calc.delete': { uz: 'O‘chirish', ru: 'Удалить' },

  'doc.certTitle': { uz: 'TADBIRKORLIK GUVOHNOMASI', ru: 'СВИДЕТЕЛЬСТВО ПРЕДПРИНИМАТЕЛЯ' },
  'doc.extractTitle': { uz: 'DAVLAT RO‘YXATIDAN O‘TGANLIGI TO‘G‘RISIDA MA’LUMOTNOMA', ru: 'ВЫПИСКА О ГОСУДАРСТВЕННОЙ РЕГИСТРАЦИИ' },
  'doc.certBody': {
    uz: 'Quyidagi shaxs tadbirkorlik asoslari bo‘yicha o‘quv kursini tamomlagan va test sinovidan muvaffaqiyatli o‘tgan:',
    ru: 'Настоящим удостоверяется, что указанное лицо прошло курс основ предпринимательства и успешно сдало тест:'
  },
  'doc.extractBody': {
    uz: 'Tadbirkorlik subyekti yagona platforma orqali davlat ro‘yxatidan o‘tkazilgan. Rekvizitlar:',
    ru: 'Субъект предпринимательства зарегистрирован через единую платформу. Реквизиты:'
  },
  'doc.holder': { uz: 'F.I.Sh.', ru: 'Ф.И.О.' },
  'doc.date': { uz: 'Berilgan sana', ru: 'Дата выдачи' },
  'doc.issuedBy': { uz: 'Bergan organ', ru: 'Выдан' },
  'doc.signature': { uz: 'Imzo va muhr', ru: 'Подпись и печать' },
  'doc.qrHint': { uz: 'QR orqali tekshirish', ru: 'Проверка по QR-коду' },
  'doc.download': { uz: 'PDF yuklab olish', ru: 'Скачать PDF' },
  'doc.hint': { uz: 'Chop etish oynasida «PDF sifatida saqlash»ni tanlang', ru: 'В окне печати выберите «Сохранить как PDF»' },
  'doc.demoNote': { uz: 'Namoyish uchun hujjat — demo prototip', ru: 'Демонстрационный документ — прототип' },
  'doc.cert': { uz: 'Guvohnoma', ru: 'Свидетельство' },
  'doc.extract': { uz: 'Ma’lumotnoma', ru: 'Выписка' },

  'chat.title': { uz: 'Yordamchi', ru: 'Помощник' },
  'chat.ph': { uz: 'Savolingizni yozing…', ru: 'Напишите свой вопрос…' },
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
