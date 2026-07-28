import { useEffect, useState } from 'react'
import { api } from '../api'
import { useT } from '../i18n'
import { Card, Spinner, KpiCard } from '../components/ui'
import Icon from '../components/Icons'

export default function Agencies() {
  const { t, tObj } = useT()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/api/agencies').then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner label={t('common.loading')} />
  if (!data) return <p className="text-red-600">—</p>

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-800">{t('ag.title')}</h1>
        <p className="text-brand-500 mt-1">{t('ag.subtitle')}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={<Icon name="building" size={20} />} value={`${data.summary.online}/${data.summary.total}`} label={t('ag.online')} tone="green" />
        <KpiCard icon={<Icon name="layers" size={20} />} value={data.summary.exchangesToday.toLocaleString('ru-RU')} label={t('ag.exchanges')} />
        <KpiCard icon={<Icon name="bolt" size={20} />} value={`${data.summary.autoShare}%`} label={t('ag.autoShare')} tone="green" />
        <KpiCard icon={<Icon name="plug" size={20} />} value={data.summary.connectedServices.toLocaleString('ru-RU')} label={t('dash.services')} tone="amber" />
      </div>

      {/* Монитор интеграций */}
      {data.you && (
        <div className="rounded-xl bg-brand-600 text-white px-4 py-3 flex items-center gap-3">
          <Icon name="shield" size={18} />
          <span className="text-sm">
            {t('ag.loggedAs')}: <b>{tObj(data.agencies.find((a) => a.code === data.you)?.name || {})}</b>
          </span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {data.agencies.map((a) => {
          const ok = a.status === 'online'
          const mine = a.code === data.you
          return (
            <Card key={a.code} className={`p-4 ${mine ? 'ring-2 ring-brand-500' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="font-medium text-brand-800 text-sm leading-tight">{tObj(a.name)}</div>
                <span className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full
                  ${ok ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  {ok ? t('ag.status.online') : t('ag.status.degraded')}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1 text-center">
                <Metric value={`${a.responseMs}ms`} label={t('ag.response')} />
                <Metric value={a.requestsToday} label={t('ag.reqToday')} />
                <Metric value={a.queue} label={t('ag.queue')} />
              </div>
              <div className="mt-2 text-[11px] text-brand-400">uptime {a.uptime}%</div>
            </Card>
          )
        })}
      </div>

      {/* Живая лента обмена */}
      <Card className="p-6">
        <h2 className="font-semibold text-brand-800 mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> {t('ag.feed')}
        </h2>
        <div className="space-y-0 max-h-96 overflow-y-auto">
          {data.events.map((e, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-b border-brand-50 last:border-0 text-sm">
              <Icon name="layers" size={15} className="text-brand-400 shrink-0" />
              <span className="font-medium text-brand-700 shrink-0">{tObj(e.agency)}</span>
              <span className="text-brand-400">·</span>
              <span className="text-brand-600">{tObj(e.action)}</span>
              <span className="text-brand-400 truncate flex-1">→ {e.target}</span>
              <span className="text-[11px] text-brand-400 shrink-0 hidden sm:block">{e.region}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function Metric({ value, label }) {
  return (
    <div>
      <div className="text-sm font-semibold text-brand-800">{value}</div>
      <div className="text-[10px] text-brand-400">{label}</div>
    </div>
  )
}
