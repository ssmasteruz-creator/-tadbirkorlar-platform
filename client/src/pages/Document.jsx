import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'
import { useT, SECTORS } from '../i18n'
import { Spinner, Button } from '../components/ui'
import Emblem from '../components/Emblem'
import Icon from '../components/Icons'
import Qr from '../components/Qr'

// Печатный документ: свидетельство предпринимателя или выписка о регистрации.
// Печать браузером даёт полноценный PDF с корректной кириллицей и латиницей.
export default function Document() {
  const { appId, kind } = useParams()
  const { t, tObj, lang } = useT()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/api/registration/${appId}`)
      .then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [appId])

  if (loading) return <Spinner label={t('common.loading')} />
  if (!data?.certificate) return <p className="text-brand-500">—</p>

  const isCert = kind !== 'extract'
  const { certificate, enterprise, application } = data
  const sector = SECTORS.find((s) => s.value === application?.sector)
  const dateStr = new Date((isCert ? certificate.issued_at : enterprise?.registered_at) + 'Z')
    .toLocaleDateString(lang === 'uz' ? 'uz-UZ' : 'ru-RU')

  const qrValue = JSON.stringify({
    n: certificate.number,
    tin: enterprise?.tin || null,
    d: dateStr
  })

  return (
    <div className="max-w-4xl mx-auto">
      {/* Панель действий — не печатается */}
      <div className="print:hidden flex flex-wrap items-center gap-3 mb-6">
        <Button onClick={() => window.print()}>
          <Icon name="file" size={18} /> {t('doc.download')}
        </Button>
        <Link to="/cabinet" className="text-sm text-brand-600 hover:underline">← {t('nav.cabinet')}</Link>
        <span className="text-xs text-brand-400 ml-auto">{t('doc.hint')}</span>
      </div>

      {/* Бланк документа */}
      <div className="doc-sheet bg-white border border-brand-200 rounded-2xl print:border-0 print:rounded-none p-10 sm:p-14 relative overflow-hidden">
        {/* Водяной знак */}
        <Emblem size={420} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.05] pointer-events-none" />

        <div className="relative">
          {/* Шапка */}
          <div className="text-center border-b-2 border-brand-700 pb-6">
            <Emblem size={78} className="mx-auto" />
            <div className="mt-3 text-[11px] uppercase tracking-[0.2em] text-brand-500">
              {t('app.country')}
            </div>
            <div className="text-sm font-semibold text-brand-800">{t('app.operator')}</div>
            <div className="text-xs text-brand-400 mt-0.5">{t('app.short')}</div>
          </div>

          {/* Заголовок */}
          <h1 className="text-center text-2xl sm:text-3xl font-bold text-brand-800 mt-8 tracking-tight">
            {isCert ? t('doc.certTitle') : t('doc.extractTitle')}
          </h1>
          <p className="text-center text-sm text-brand-500 mt-1">
            № {certificate.number}
          </p>

          {/* Содержимое */}
          <div className="mt-8 grid sm:grid-cols-[1fr_auto] gap-8 items-start">
            <div className="space-y-3">
              {isCert ? (
                <>
                  <p className="text-brand-700 leading-relaxed">{t('doc.certBody')}</p>
                  <Row label={t('doc.holder')} value={data.holder || application?.holder_name || '—'} />
                  <Row label={t('step1.idea')} value={application?.business_idea} />
                  <Row label={t('step1.sector')} value={sector ? tObj(sector) : application?.sector} />
                  <Row label={t('step1.region')} value={application?.region} />
                  {data.progress?.test_score != null && (
                    <Row label={t('step4.score')} value={`${data.progress.test_score} / 100`} />
                  )}
                </>
              ) : (
                <>
                  <p className="text-brand-700 leading-relaxed">{t('doc.extractBody')}</p>
                  <Row label={t('ent.name')} value={enterprise?.name} />
                  <Row label={t('ent.tin')} value={enterprise?.tin} mono />
                  <Row label={t('ent.bank')} value={enterprise?.bank_account} mono />
                  <Row label={t('ent.stat')} value={enterprise?.stat_code} mono />
                  <Row label={t('ent.eds')} value={enterprise?.eds_serial} mono />
                  <Row label={t('step1.region')} value={enterprise?.region} />
                  <Row label={t('step1.sector')} value={sector ? tObj(sector) : enterprise?.sector} />
                </>
              )}
            </div>

            {/* QR */}
            <div className="text-center shrink-0">
              <div className="p-2 border border-brand-200 rounded-xl inline-block bg-white">
                <Qr value={qrValue} size={132} />
              </div>
              <div className="text-[10px] text-brand-400 mt-1.5 max-w-[140px]">{t('doc.qrHint')}</div>
            </div>
          </div>

          {/* Подвал документа */}
          <div className="mt-12 pt-6 border-t border-brand-200 flex items-end justify-between gap-6">
            <div className="text-xs text-brand-500">
              <div>{t('doc.date')}: <b className="text-brand-700">{dateStr}</b></div>
              <div className="mt-1">{t('doc.issuedBy')}: {t('app.operator')}</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] text-brand-400 border-t border-brand-300 pt-1 px-6">
                {t('doc.signature')}
              </div>
            </div>
          </div>

          <p className="mt-6 text-[10px] text-brand-300 text-center">{t('doc.demoNote')}</p>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, mono = false }) {
  return (
    <div className="flex gap-3 text-sm">
      <span className="w-40 shrink-0 text-brand-500">{label}:</span>
      <span className={`font-medium text-brand-800 ${mono ? 'font-mono tracking-tight' : ''}`}>
        {value || '—'}
      </span>
    </div>
  )
}
