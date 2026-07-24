import { Link } from 'react-router-dom'
import { useT } from '../i18n'
import { useAuth } from '../auth'
import { Card } from '../components/ui'
import Emblem from '../components/Emblem'
import Icon from '../components/Icons'

export default function Landing() {
  const { t } = useT()
  const { user } = useAuth()

  const principles = [
    { key: 'landing.p1', icon: 'landmark' },
    { key: 'landing.p2', icon: 'layers' },
    { key: 'landing.p3', icon: 'cpu' },
    { key: 'landing.p4', icon: 'bolt' }
  ]
  const steps = [
    { key: 'wizard.s1', desc: 'step.d1', icon: 'fileEdit' },
    { key: 'wizard.s2', desc: 'step.d2', icon: 'cpu' },
    { key: 'wizard.s3', desc: 'step.d3', icon: 'book' },
    { key: 'wizard.s4', desc: 'step.d4', icon: 'clipboardCheck' },
    { key: 'wizard.s5', desc: 'step.d5', icon: 'award' },
    { key: 'wizard.s6', desc: 'step.d6', icon: 'badgeCheck' }
  ]

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 text-white p-8 sm:p-14">
        {/* Тонкий геометрический узор + световое пятно */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          <defs>
            <pattern id="stars" width="72" height="72" patternUnits="userSpaceOnUse">
              <path d="M36 16l4.5 15.5L56 36l-15.5 4.5L36 56l-4.5-15.5L16 36l15.5-4.5z"
                fill="none" stroke="white" strokeWidth="1" opacity="0.07" />
            </pattern>
            <radialGradient id="glow" cx="78%" cy="0%" r="70%">
              <stop offset="0%" stopColor="white" stopOpacity="0.16" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#stars)" />
          <rect width="100%" height="100%" fill="url(#glow)" />
        </svg>
        {/* Герб — белый силуэт водяным знаком */}
        <Emblem
          mono
          size={430}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-8 opacity-[0.08] pointer-events-none hidden md:block"
        />

        <div className="relative max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Emblem size={52} className="text-white" />
            <div className="leading-tight">
              <div className="text-xs uppercase tracking-widest text-brand-100">{t('app.country')}</div>
              <div className="text-base font-bold">{t('app.short')}</div>
              <div className="text-xs text-brand-100/80">{t('app.operator')}</div>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{t('landing.title')}</h1>
          <p className="mt-4 text-brand-50/90 text-lg">{t('landing.desc')}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={user ? '/register' : '/login'}
              className="inline-flex items-center gap-2 bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:bg-brand-50 shadow-lg shadow-brand-900/20"
            >
              {t('landing.cta')} →
            </Link>
            <Link
              to={user ? '/calculator' : '/login'}
              state={user ? undefined : { from: '/calculator' }}
              className="inline-flex items-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10"
            >
              <Icon name="chart" size={18} /> {t('landing.calc.cta')}
            </Link>
          </div>
        </div>
      </section>

      {/* Принципы */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1.5 h-6 rounded-full bg-brand-600" />
          <h2 className="text-xl font-bold text-brand-800">{t('landing.principles')}</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {principles.map((p) => (
            <Card key={p.key} className="p-5 hover:shadow-md hover:-translate-y-0.5 transition group">
              <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 grid place-items-center group-hover:bg-brand-600 group-hover:text-white transition">
                <Icon name={p.icon} size={22} />
              </div>
              <p className="mt-3 text-sm text-brand-700 font-medium">{t(p.key)}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 6 этапов */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1.5 h-6 rounded-full bg-emerald-500" />
          <h2 className="text-xl font-bold text-brand-800">{t('landing.steps')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {steps.map((s, i) => (
            <div key={s.key} className="relative">
              {/* Стрелка-коннектор между этапами */}
              {i < steps.length - 1 && (
                <div className="hidden xl:flex absolute top-9 -right-3 z-10 text-brand-300 items-center">
                  <Icon name="chevron" size={18} />
                </div>
              )}
              <Card className="h-full p-5 hover:shadow-md hover:-translate-y-0.5 transition group">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 grid place-items-center group-hover:bg-brand-600 group-hover:text-white transition">
                    <Icon name={s.icon} size={24} />
                  </div>
                  <span className="text-2xl font-bold text-brand-100 group-hover:text-brand-200 transition tabular-nums">
                    0{i + 1}
                  </span>
                </div>
                <div className="mt-4 font-semibold text-brand-800">{t(s.key)}</div>
                <p className="mt-1 text-xs text-brand-500 leading-snug">{t(s.desc)}</p>
              </Card>
            </div>
          ))}
        </div>
      </section>

      {/* Калькулятор проекта */}
      <section>
        <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-brand-600 text-white grid place-items-center shrink-0">
            <Icon name="chart" size={28} />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-brand-800">{t('landing.calc.title')}</h2>
            <p className="mt-1 text-sm text-brand-500 max-w-2xl">{t('landing.calc.desc')}</p>
          </div>
          <Link
            to={user ? '/calculator' : '/login'}
            state={user ? undefined : { from: '/calculator' }}
            className="inline-flex items-center gap-2 bg-brand-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-brand-700 shrink-0"
          >
            {t('landing.calc.cta')} →
          </Link>
        </Card>
      </section>
    </div>
  )
}
