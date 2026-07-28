import { Link } from 'react-router-dom'
import { useT } from '../i18n'
import { useAuth } from '../auth'
import { Card } from '../components/ui'
import Icon from '../components/Icons'
import Emblem from '../components/Emblem'

export default function About() {
  const { t } = useT()
  const { user } = useAuth()

  const steps = [
    { k: 'wizard.s1', d: 'step.d1', icon: 'fileEdit' },
    { k: 'wizard.s2', d: 'step.d2', icon: 'cpu' },
    { k: 'wizard.s3', d: 'step.d3', icon: 'book' },
    { k: 'wizard.s4', d: 'step.d4', icon: 'clipboardCheck' },
    { k: 'wizard.s5', d: 'step.d5', icon: 'award' },
    { k: 'wizard.s6', d: 'step.d6', icon: 'badgeCheck' }
  ]
  const kpis = [
    ['about.k1.b', 'about.k1.a', 'about.k1.l'],
    ['about.k2.b', 'about.k2.a', 'about.k2.l'],
    ['about.k3.b', 'about.k3.a', 'about.k3.l'],
    ['about.k4.b', 'about.k4.a', 'about.k4.l']
  ]
  const feats = [
    ['about.f1', 'cpu'], ['about.f2', 'layers'], ['about.f3', 'chart'],
    ['about.f4', 'bolt'], ['about.f5', 'gift'], ['about.f6', 'building']
  ]

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 text-white p-8 sm:p-14">
        <Emblem size={320} className="absolute -right-16 -top-12 opacity-[0.10] pointer-events-none hidden sm:block" />
        <div className="relative max-w-3xl">
          <Emblem size={56} className="mb-5" />
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{t('about.hero')}</h1>
          <p className="mt-4 text-brand-50/90 text-lg">{t('about.lead')}</p>
          <Link to={user ? '/register' : '/login'}
            className="inline-flex items-center gap-2 mt-8 bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:bg-brand-50 shadow-lg shadow-brand-900/20">
            {t('about.cta')} →
          </Link>
        </div>
      </section>

      {/* Проблема / Решение */}
      <section className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 border-l-4 border-l-red-400">
          <div className="flex items-center gap-2 text-red-500 font-semibold mb-2">
            <Icon name="shield" size={18} /> {t('about.problem.t')}
          </div>
          <p className="text-brand-600 text-sm leading-relaxed">{t('about.problem.d')}</p>
        </Card>
        <Card className="p-6 border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-2 text-emerald-600 font-semibold mb-2">
            <Icon name="badgeCheck" size={18} /> {t('about.solution.t')}
          </div>
          <p className="text-brand-600 text-sm leading-relaxed">{t('about.solution.d')}</p>
        </Card>
      </section>

      {/* KPI */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1.5 h-6 rounded-full bg-emerald-500" />
          <h2 className="text-xl font-bold text-brand-800">{t('about.kpi.t')}</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map(([b, a, l]) => (
            <Card key={l} className="p-5 text-center">
              <div className="text-xs text-brand-400 line-through">{t(b)}</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{t(a)}</div>
              <div className="text-xs text-brand-500 mt-1">{t(l)}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* Как работает */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1.5 h-6 rounded-full bg-brand-600" />
          <h2 className="text-xl font-bold text-brand-800">{t('about.how.t')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {steps.map((s, i) => (
            <Card key={s.k} className="p-5">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
                  <Icon name={s.icon} size={22} />
                </div>
                <span className="text-2xl font-bold text-brand-100 tabular-nums">0{i + 1}</span>
              </div>
              <div className="mt-3 font-semibold text-brand-800 text-sm">{t(s.k)}</div>
              <p className="mt-1 text-xs text-brand-500">{t(s.d)}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Возможности */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1.5 h-6 rounded-full bg-brand-400" />
          <h2 className="text-xl font-bold text-brand-800">{t('about.feat.t')}</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {feats.map(([k, icon]) => (
            <Card key={k} className="p-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-600 text-white grid place-items-center shrink-0">
                <Icon name={icon} size={20} />
              </div>
              <span className="text-sm font-medium text-brand-700">{t(k)}</span>
            </Card>
          ))}
        </div>
      </section>

      {/* Архитектура */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1.5 h-6 rounded-full bg-brand-700" />
          <h2 className="text-xl font-bold text-brand-800">{t('about.arch.t')}</h2>
        </div>
        <Card className="p-6 overflow-x-auto">
          <div className="flex items-center gap-3 min-w-[640px] text-center text-xs font-medium">
            <ArchBox icon="building" label={{ uz: 'Fuqaro / Tadbirkor', ru: 'Гражданин / Бизнес' }} />
            <Arrow />
            <ArchBox icon="layers" label={{ uz: 'Yagona platforma', ru: 'Единая платформа' }} tone="brand" />
            <Arrow />
            <ArchBox icon="cpu" label={{ uz: 'AI + API shlyuz', ru: 'AI + API-шлюз' }} />
            <Arrow />
            <ArchBox icon="building" label={{ uz: '13 davlat organi', ru: '13 госорганов' }} />
          </div>
        </Card>
      </section>
    </div>
  )
}

function ArchBox({ icon, label, tone }) {
  const { tObj } = useT()
  return (
    <div className={`flex-1 rounded-xl p-4 grid place-items-center gap-2 ${tone === 'brand' ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700'}`}>
      <Icon name={icon} size={22} />
      <span>{tObj(label)}</span>
    </div>
  )
}
function Arrow() {
  return <Icon name="chevron" size={18} className="text-brand-300 shrink-0" />
}
