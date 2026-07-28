import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useT } from '../i18n'
import { Card, Spinner, Badge, KpiCard } from '../components/ui'
import Icon from '../components/Icons'

export default function Cabinet() {
  const { t, tObj } = useT()
  const [loading, setLoading] = useState(true)
  const [ent, setEnt] = useState(null)
  const [scoring, setScoring] = useState(null)
  const [programs, setPrograms] = useState([])
  const [steps, setSteps] = useState([])

  useEffect(() => {
    (async () => {
      try {
        const { enterprises } = await api.get('/api/services')
        const e = enterprises[0] || null
        setEnt(e)
        if (e) {
          const [{ scoring }, sup, adv] = await Promise.all([
            api.get(`/api/ai/scoring/${e.id}`),
            api.get(`/api/support/${e.id}`).catch(() => ({ programs: [] })),
            api.get(`/api/adviser/${e.id}`).catch(() => ({ steps: [] }))
          ])
          setScoring(scoring)
          setPrograms(sup.programs || [])
          setSteps(adv.steps || [])
        }
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading) return <Spinner label={t('common.loading')} />

  if (!ent) {
    return (
      <Card className="p-8 text-center max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-500 grid place-items-center mx-auto">
          <Icon name="building" size={28} />
        </div>
        <p className="mt-3 text-brand-600">{t('cabinet.noEnt')}</p>
        <Link to="/register" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand-600 text-white">
          {t('nav.register')} →
        </Link>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand-800">{t('cabinet.title')}</h1>

      <Card className="p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-lg font-semibold text-brand-800">{ent.name}</div>
            <div className="mt-2 grid sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
              <Row label={t('ent.tin')} value={ent.tin} />
              <Row label={t('ent.bank')} value={ent.bank_account} />
              <Row label={t('ent.stat')} value={ent.stat_code} />
              <Row label={t('ent.eds')} value={ent.eds_serial} />
            </div>
          </div>
          <Badge tone="green">● {t('services.connected')} {ent.connected}/{ent.total}</Badge>
        </div>
      </Card>

      {/* E-советник: следующие шаги */}
      {steps.length > 0 && (
        <Card className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-brand-800 flex items-center gap-2">
              <Icon name="badgeCheck" size={20} /> {t('adv.title')}
            </h2>
            <p className="text-sm text-brand-500">{t('adv.subtitle')}</p>
          </div>
          <div className="space-y-2">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-brand-100 hover:bg-brand-50/50 transition">
                <div className="w-8 h-8 rounded-full bg-brand-600 text-white grid place-items-center text-sm font-bold shrink-0">
                  {i + 1}
                </div>
                <div className="w-9 h-9 rounded-lg bg-brand-50 text-brand-600 grid place-items-center shrink-0">
                  <Icon name={s.icon} size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-brand-800 flex items-center gap-2">
                    {tObj(s.title)}
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-brand-50 text-brand-500">{t('adv.type.' + s.type)}</span>
                  </div>
                  <div className="text-xs text-brand-500 truncate">{tObj(s.desc)}</div>
                </div>
                <Link to={s.link} className="shrink-0 text-xs px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100">
                  {t('adv.go')} →
                </Link>
              </div>
            ))}
          </div>
        </Card>
      )}

      {scoring && (
        <div>
          <h2 className="text-lg font-semibold text-brand-800 mb-3">{t('cabinet.scoring')}</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <KpiCard icon={<Icon name="star" size={20} />} value={scoring.rating} label={t('cabinet.rating')} tone="green" />
            <KpiCard icon={<Icon name="chart" size={20} />} value={scoring.score} label={t('cabinet.score')} />
            <KpiCard icon={<Icon name="shield" size={20} />} value={scoring.risk_index} label={t('cabinet.risk')} tone="amber" />
          </div>
        </div>
      )}

      {/* Умный подбор господдержки */}
      {programs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-brand-800 mb-3 flex items-center gap-2">
            <Icon name="gift" size={20} /> {t('sup.title')}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {programs.slice(0, 6).map((p) => {
              const tone = p.match >= 75 ? 'emerald' : p.match >= 55 ? 'amber' : 'brand'
              const bar = { emerald: 'bg-emerald-500', amber: 'bg-amber-500', brand: 'bg-brand-400' }[tone]
              const txt = { emerald: 'text-emerald-600', amber: 'text-amber-600', brand: 'text-brand-500' }[tone]
              return (
                <Card key={p.id} className="p-4 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-brand-50 text-brand-600">{tObj(p.kind)}</span>
                    <span className={`text-sm font-bold ${txt}`}>{p.match}%</span>
                  </div>
                  <div className="mt-2 font-semibold text-brand-800 text-sm">{tObj(p.name)}</div>
                  <div className="w-full h-1.5 bg-brand-50 rounded-full mt-2 overflow-hidden">
                    <div className={`h-full ${bar} rounded-full`} style={{ width: `${p.match}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-brand-500 leading-snug flex-1">{tObj(p.desc)}</p>
                  {p.reasons?.[0] && (
                    <div className="mt-2 text-[11px] text-brand-400 flex items-center gap-1">
                      <Icon name="badgeCheck" size={12} /> {tObj(p.reasons[0])}
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link to="/services" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-50 text-brand-700 hover:bg-brand-100">
          {t('services.title')} →
        </Link>
        <Link to={`/document/${ent.application_id}/certificate`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-brand-200 text-brand-700 hover:bg-brand-50">
          <Icon name="award" size={18} /> {t('doc.cert')}
        </Link>
        <Link to={`/document/${ent.application_id}/extract`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-brand-200 text-brand-700 hover:bg-brand-50">
          <Icon name="file" size={18} /> {t('doc.extract')}
        </Link>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-brand-500">{label}</span>
      <span className="font-mono text-brand-800 truncate">{value}</span>
    </div>
  )
}
