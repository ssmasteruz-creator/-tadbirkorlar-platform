import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'
import { useT, SECTORS } from '../i18n'
import { Spinner, Button } from '../components/ui'
import Emblem from '../components/Emblem'
import Icon from '../components/Icons'

// Бизнес-план: генерируется AI (или правилами) и печатается браузером в PDF.
export default function BusinessPlan() {
  const { enterpriseId } = useParams()
  const { t, tObj, lang } = useT()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get(`/api/plan/${enterpriseId}?lang=${lang}`)
      .then(setData).catch(() => {}).finally(() => setLoading(false))
  }, [enterpriseId, lang])

  if (loading) return <Spinner label={t('plan.generating')} />
  if (!data?.plan) return <p className="text-brand-500">—</p>

  const { plan, enterprise } = data
  const sector = SECTORS.find((s) => s.value === enterprise?.sector)
  const sections = [
    ['plan.s.summary', plan.summary],
    ['plan.s.market', plan.market],
    ['plan.s.model', plan.model],
    ['plan.s.finance', plan.finance],
    ['plan.s.risks', plan.risks],
    ['plan.s.year', plan.year_plan]
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="print:hidden flex flex-wrap items-center gap-3 mb-6">
        <Button onClick={() => window.print()}>
          <Icon name="file" size={18} /> {t('doc.download')}
        </Button>
        <Link to="/cabinet" className="text-sm text-brand-600 hover:underline">← {t('nav.cabinet')}</Link>
        <span className="text-xs text-brand-400 ml-auto inline-flex items-center gap-1">
          <Icon name="cpu" size={13} /> {plan.source === 'claude' ? 'AI (Claude)' : t('plan.byRules')}
        </span>
      </div>

      <div className="doc-sheet bg-white border border-brand-200 rounded-2xl print:border-0 print:rounded-none p-10 sm:p-14 relative overflow-hidden">
        <Emblem size={420} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.04] pointer-events-none" />
        <div className="relative">
          <div className="text-center border-b-2 border-brand-700 pb-6">
            <Emblem size={64} className="mx-auto" />
            <div className="mt-3 text-[11px] uppercase tracking-[0.2em] text-brand-500">{t('app.country')}</div>
            <div className="text-sm font-semibold text-brand-800">{t('app.short')}</div>
          </div>

          <h1 className="text-center text-2xl sm:text-3xl font-bold text-brand-800 mt-8">{t('plan.title')}</h1>
          <p className="text-center text-sm text-brand-500 mt-1">
            {enterprise?.name} · {sector ? tObj(sector) : enterprise?.sector} · {enterprise?.region}
          </p>

          <div className="mt-8 space-y-6">
            {sections.map(([key, items], i) => (
              <section key={key}>
                <h2 className="text-base font-bold text-brand-800 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white grid place-items-center text-xs">{i + 1}</span>
                  {t(key)}
                </h2>
                <ul className="mt-2 ml-8 space-y-1">
                  {(items || []).map((b, j) => (
                    <li key={j} className="text-sm text-brand-700 flex gap-2">
                      <span className="text-brand-400">•</span>{b}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <p className="mt-10 text-[10px] text-brand-300 text-center">{t('doc.demoNote')}</p>
        </div>
      </div>
    </div>
  )
}
