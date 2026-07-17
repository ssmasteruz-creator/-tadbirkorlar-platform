import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useT } from '../i18n'
import { Card, Spinner, Badge } from '../components/ui'
import Icon, { SERVICE_ICON } from '../components/Icons'

export default function Services() {
  const { t, tObj } = useT()
  const [loading, setLoading] = useState(true)
  const [ent, setEnt] = useState(null)
  const [services, setServices] = useState([])

  useEffect(() => {
    (async () => {
      try {
        const { enterprises } = await api.get('/api/services')
        const e = enterprises[0]
        if (e) {
          const data = await api.get(`/api/services/${e.id}`)
          setEnt(data.enterprise)
          setServices(data.services)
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
          <Card key={s.id} className="p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
                <Icon name={SERVICE_ICON[s.type] || 'file'} size={24} />
              </div>
              <Badge tone={s.status === 'connected' ? 'green' : 'amber'}>
                {s.status === 'connected' ? t('services.connected') : t('services.pending')}
              </Badge>
            </div>
            <div className="mt-3 font-medium text-brand-800">{tObj(s.label)}</div>
          </Card>
        ))}
      </div>
    </div>
  )
}
