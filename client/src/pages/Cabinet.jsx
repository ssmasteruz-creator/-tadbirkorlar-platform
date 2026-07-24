import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useT } from '../i18n'
import { Card, Spinner, Badge, KpiCard } from '../components/ui'
import Icon from '../components/Icons'

export default function Cabinet() {
  const { t } = useT()
  const [loading, setLoading] = useState(true)
  const [ent, setEnt] = useState(null)
  const [scoring, setScoring] = useState(null)

  useEffect(() => {
    (async () => {
      try {
        const { enterprises } = await api.get('/api/services')
        const e = enterprises[0] || null
        setEnt(e)
        if (e) {
          const { scoring } = await api.get(`/api/ai/scoring/${e.id}`)
          setScoring(scoring)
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
