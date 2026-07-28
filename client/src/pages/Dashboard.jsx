import { useEffect, useState } from 'react'
import { api } from '../api'
import { useT, SECTORS } from '../i18n'
import { Card, Spinner, KpiCard, BarList, AreaChart, Donut } from '../components/ui'
import Icon from '../components/Icons'
import RegionMap from '../components/RegionMap'
import Emblem from '../components/Emblem'

const MONTHS_UZ = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek']
const MONTHS_RU = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

export default function Dashboard() {
  const { t, tObj, lang } = useT()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [region, setRegion] = useState(null)

  useEffect(() => {
    api.get('/api/dashboard').then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner label={t('common.loading')} />
  if (!data) return <p className="text-red-600">—</p>

  const sectorLabel = (key) => {
    const s = SECTORS.find((x) => x.value === key)
    return s ? tObj(s) : key
  }
  const ratingData = Object.entries(data.ratingDist).map(([key, value]) => ({ key, value }))
  // «2026-07» → «июл» / «iyl»
  const monthLabel = (key) => {
    const m = Number(String(key).slice(5, 7)) - 1
    return (lang === 'uz' ? MONTHS_UZ : MONTHS_RU)[m] || key
  }
  const monthly = data.monthly || []

  const today = new Date().toLocaleDateString(lang === 'uz' ? 'uz-UZ' : 'ru-RU',
    { day: '2-digit', month: 'long', year: 'numeric' })

  return (
    <div className="space-y-8">
      {/* Шапка только для печати (PDF-отчёт) */}
      <div className="hidden print:flex items-center gap-3 border-b border-brand-200 pb-3 mb-2">
        <Emblem size={44} />
        <div>
          <div className="text-xs uppercase tracking-wider text-brand-400">{t('app.country')} · {t('app.operator')}</div>
          <div className="font-bold text-brand-800">{t('app.short')} — {t('dash.report')}</div>
          <div className="text-xs text-brand-500">{today}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-800">{t('dash.title')}</h1>
        <div className="flex items-center gap-3">
          {data.summary.topSector && (
            <span className="text-sm text-brand-500">
              {t('dash.topSector')}: <b className="text-brand-700">{sectorLabel(data.summary.topSector)}</b>
            </span>
          )}
          <button onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100">
            <Icon name="file" size={16} /> {t('dash.report')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard icon={<Icon name="building" size={20} />} value={data.summary.totalEnterprises} label={t('dash.enterprises')} />
        <KpiCard icon={<Icon name="fileList" size={20} />} value={data.summary.totalApplications} label={t('dash.applications')} />
        <KpiCard icon={<Icon name="plug" size={20} />} value={`${data.summary.servicesConnected}/${data.summary.servicesTotal}`} label={t('dash.services')} tone="green" />
        <KpiCard icon={<Icon name="clock" size={20} />} value={data.summary.avgRegistrationDays <= 1 ? '≤1' : data.summary.avgRegistrationDays} label={t('dash.avgDays')} tone="amber" />
        {data.satisfaction && (
          <KpiCard icon={<Icon name="star" size={20} />} value={`${data.satisfaction.percent}%`} label={t('dash.satisfaction')} tone="green" />
        )}
      </div>

      {/* Экономический эффект для государства */}
      {data.effect && (
        <Card className="p-6 bg-gradient-to-br from-brand-800 to-brand-600 text-white border-0">
          <div className="flex items-center gap-2 mb-4">
            <Icon name="chart" size={20} />
            <h2 className="font-semibold">{t('dash.effect')}</h2>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <EffectStat value={data.effect.jobs.toLocaleString('ru-RU')} label={t('dash.jobs')} />
            <EffectStat value={`${data.effect.turnoverBln.toLocaleString('ru-RU')} ${t('dash.bln')}`} label={t('dash.turnover')} />
            <EffectStat value={`${data.effect.taxesBln.toLocaleString('ru-RU')} ${t('dash.bln')}`} label={t('dash.taxes')} />
          </div>
        </Card>
      )}

      {/* Динамика регистраций по месяцам */}
      {monthly.length > 1 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-brand-800">{t('dash.dynamics')}</h2>
            <span className="text-xs text-brand-400">{t('dash.last12')}</span>
          </div>
          <AreaChart data={monthly.map((m) => ({ key: m.month, value: m.value }))} labelFn={monthLabel} />
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-semibold text-brand-800 mb-4">{t('dash.bySector')}</h2>
          {data.bySector.length ? (
            <div className="flex items-center gap-5">
              <Donut data={data.bySector} />
              <div className="flex-1 space-y-1.5">
                {data.bySector.slice(0, 6).map((s, i) => (
                  <div key={s.key} className="flex items-center gap-2 text-sm">
                    <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{
                      background: ['#1f4c93', '#2f63b0', '#4f83c9', '#82abdd', '#b3cdec', '#0f766e'][i]
                    }} />
                    <span className="flex-1 text-brand-600 truncate">{sectorLabel(s.key)}</span>
                    <span className="font-medium text-brand-800">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <Empty />}
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-brand-800">{t('dash.map')}</h2>
            {region && (
              <span className="text-sm text-brand-600">
                {region}: <b>{data.byRegion.find((x) => x.key === region)?.value || 0}</b>
                <button onClick={() => setRegion(null)} className="ml-2 text-brand-400 hover:text-brand-600">✕</button>
              </span>
            )}
          </div>
          {data.byRegion.length ? (
            <RegionMap data={data.byRegion} selected={region} onSelect={setRegion} />
          ) : <Empty />}
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold text-brand-800 mb-4">{t('dash.ratings')}</h2>
          <BarList data={ratingData} />
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold text-brand-800 mb-4">{t('dash.kpi')}</h2>
          <div className="space-y-2 text-sm">
            {data.kpi.map((k) => (
              <div key={k.key} className="flex items-center gap-2 py-1 border-b border-brand-50 last:border-0">
                <span className="flex-1 text-brand-600">{tObj(k.label)}</span>
                <span className="text-brand-400 line-through">{tObj(k.before)}</span>
                <span className="text-emerald-600 font-semibold">→ {tObj(k.now)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

function Empty() {
  return <p className="text-sm text-brand-400">—</p>
}

function EffectStat({ value, label }) {
  return (
    <div>
      <div className="text-2xl sm:text-3xl font-bold">{value}</div>
      <div className="mt-1 text-xs text-brand-100/80">{label}</div>
    </div>
  )
}
