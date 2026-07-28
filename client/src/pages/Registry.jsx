import { useEffect, useState } from 'react'
import { api } from '../api'
import { useT, SECTORS } from '../i18n'
import { Card, Badge, inputCls, Button } from '../components/ui'
import Icon from '../components/Icons'
import Emblem from '../components/Emblem'

export default function Registry() {
  const { t, tObj } = useT()
  const [q, setQ] = useState('')
  const [data, setData] = useState({ total: 0, results: [] })
  const [cert, setCert] = useState('')
  const [verify, setVerify] = useState(null)

  const load = (query = '') => api.get(`/api/registry?q=${encodeURIComponent(query)}`).then(setData).catch(() => {})
  useEffect(() => { load() }, [])

  const sectorLabel = (key) => { const s = SECTORS.find((x) => x.value === key); return s ? tObj(s) : key }
  const doVerify = async () => {
    if (!cert.trim()) return
    try { setVerify(await api.get(`/api/registry/verify/${encodeURIComponent(cert.trim())}`)) }
    catch { setVerify({ valid: false }) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Emblem size={40} />
        <div>
          <h1 className="text-2xl font-bold text-brand-800">{t('reg.title')}</h1>
          <p className="text-brand-500 text-sm">{t('reg.subtitle')}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Поиск и таблица */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex gap-2">
            <input className={inputCls} value={q}
              onChange={(e) => { setQ(e.target.value); load(e.target.value) }}
              placeholder={t('reg.search')} />
          </div>
          <p className="text-xs text-brand-400">{t('reg.total')}: <b className="text-brand-600">{data.total}</b></p>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="bg-brand-50 text-brand-500 text-left text-xs">
                    <th className="px-4 py-2.5 font-medium">{t('reg.name')}</th>
                    <th className="px-4 py-2.5 font-medium">{t('reg.tin')}</th>
                    <th className="px-4 py-2.5 font-medium">{t('reg.region')}</th>
                    <th className="px-4 py-2.5 font-medium">{t('reg.sector')}</th>
                    <th className="px-4 py-2.5 font-medium">{t('reg.date')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-6 text-center text-brand-400">{t('reg.empty')}</td></tr>
                  )}
                  {data.results.map((r) => (
                    <tr key={r.tin} className="border-t border-brand-50 hover:bg-brand-50/50">
                      <td className="px-4 py-2.5 text-brand-800 font-medium">{r.name}</td>
                      <td className="px-4 py-2.5 font-mono text-brand-600">{r.tin}</td>
                      <td className="px-4 py-2.5 text-brand-600">{r.region}</td>
                      <td className="px-4 py-2.5 text-brand-600">{sectorLabel(r.sector)}</td>
                      <td className="px-4 py-2.5 text-brand-500">{String(r.registered_at).slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Проверка сертификата */}
        <Card className="p-6 h-fit">
          <h2 className="font-semibold text-brand-800 flex items-center gap-2 mb-3">
            <Icon name="badgeCheck" size={18} /> {t('reg.verify')}
          </h2>
          <div className="space-y-2">
            <input className={inputCls} value={cert} onChange={(e) => setCert(e.target.value)} placeholder={t('reg.verifyPh')} />
            <Button onClick={doVerify} className="w-full">{t('reg.verifyBtn')}</Button>
          </div>
          {verify && (
            <div className={`mt-4 rounded-xl p-4 ${verify.valid ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
              <div className={`flex items-center gap-2 font-semibold ${verify.valid ? 'text-emerald-600' : 'text-red-600'}`}>
                <Icon name={verify.valid ? 'badgeCheck' : 'close'} size={18} />
                {verify.valid ? t('reg.valid') : t('reg.invalid')}
              </div>
              {verify.valid && verify.enterprise && (
                <div className="mt-2 text-sm text-brand-600 space-y-0.5">
                  <div>{verify.enterprise.name}</div>
                  <div className="font-mono text-xs">{verify.enterprise.tin}</div>
                  <Badge tone="green">● {t('reg.status')}</Badge>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
