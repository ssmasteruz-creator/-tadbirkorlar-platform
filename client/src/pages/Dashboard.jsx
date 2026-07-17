import { useEffect, useState } from 'react'
import { api } from '../api'
import { useT, SECTORS } from '../i18n'
import { Card, Spinner, KpiCard, BarList } from '../components/ui'
import Icon from '../components/Icons'

export default function Dashboard() {
  const { t, tObj } = useT()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)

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

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-brand-800">{t('dash.title')}</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={<Icon name="building" size={20} />} value={data.summary.totalEnterprises} label={t('dash.enterprises')} />
        <KpiCard icon={<Icon name="fileList" size={20} />} value={data.summary.totalApplications} label={t('dash.applications')} />
        <KpiCard icon={<Icon name="plug" size={20} />} value={`${data.summary.servicesConnected}/${data.summary.servicesTotal}`} label={t('dash.services')} tone="green" />
        <KpiCard icon={<Icon name="clock" size={20} />} value={data.summary.avgRegistrationDays <= 1 ? '≤1' : data.summary.avgRegistrationDays} label={t('dash.avgDays')} tone="amber" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-semibold text-brand-800 mb-4">{t('dash.bySector')}</h2>
          {data.bySector.length ? <BarList data={data.bySector} labelFn={sectorLabel} /> : <Empty />}
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold text-brand-800 mb-4">{t('dash.byRegion')}</h2>
          {data.byRegion.length ? <BarList data={data.byRegion} /> : <Empty />}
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
