import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useT } from '../i18n'
import { Card, Spinner, Badge, Stars } from '../components/ui'
import Icon, { SERVICE_ICON } from '../components/Icons'

export default function Services() {
  const { t, tObj } = useT()
  const [loading, setLoading] = useState(true)
  const [ent, setEnt] = useState(null)
  const [services, setServices] = useState([])
  const [ratings, setRatings] = useState({})
  const [saved, setSaved] = useState(null)

  useEffect(() => {
    (async () => {
      try {
        const { enterprises } = await api.get('/api/services')
        const e = enterprises[0]
        if (e) {
          const [data, r] = await Promise.all([
            api.get(`/api/services/${e.id}`),
            api.get(`/api/ratings/${e.id}`).catch(() => ({ ratings: {} }))
          ])
          setEnt(data.enterprise)
          setServices(data.services)
          setRatings(r.ratings || {})
        }
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const rate = async (type, stars) => {
    setRatings((prev) => ({ ...prev, [type]: { stars } }))
    setSaved(type)
    setTimeout(() => setSaved(null), 2000)
    try { await api.post('/api/ratings', { enterpriseId: ent.id, service_type: type, stars }) } catch {}
  }

  if (loading) return <Spinner label={t('common.loading')} />

  if (!ent) {
    return (
      <Card className="p-8 text-center max-w-md mx-auto">
        <p className="text-brand-600">{t('cabinet.noEnt')}</p>
        <Link to="/register" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand-600 text-white">
          {t('nav.register')} →
        </Link>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-800">{t('services.title')}</h1>
        <p className="text-brand-500 mt-1">{ent.name}</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => (
          <Card key={s.id} className="p-5 hover:shadow-md transition flex flex-col">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
                <Icon name={SERVICE_ICON[s.type] || 'file'} size={24} />
              </div>
              <Badge tone={s.status === 'connected' ? 'green' : 'amber'}>
                {s.status === 'connected' ? t('services.connected') : t('services.pending')}
              </Badge>
            </div>
            <div className="mt-3 font-medium text-brand-800 flex-1">{tObj(s.label)}</div>

            {/* Оценка услуги — только для подключённых */}
            {s.status === 'connected' && (
              <div className="mt-3 pt-3 border-t border-brand-50">
                <div className="text-xs text-brand-400 mb-1">
                  {ratings[s.type]?.stars ? t('rate.your') : t('rate.title')}
                </div>
                <Stars value={ratings[s.type]?.stars || 0} onRate={(n) => rate(s.type, n)} size={18} />
                {saved === s.type && <span className="ml-2 text-[11px] text-emerald-600">{t('rate.saved')}</span>}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
