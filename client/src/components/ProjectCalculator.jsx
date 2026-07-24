import { useMemo, useState, useEffect } from 'react'
import { useT } from '../i18n'
import { analyzeProject, breakEven, wacc, capm, eirr } from '../lib/finance'
import { api } from '../api'
import { Card, Field, inputCls, Badge, Button } from './ui'
import Icon from './Icons'

const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const nf2 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })

const toneOf = { good: 'green', warn: 'amber', bad: 'red' }
const barOf = { good: 'bg-emerald-500', warn: 'bg-amber-500', bad: 'bg-red-500' }
const textOf = { good: 'text-emerald-600', warn: 'text-amber-600', bad: 'text-red-600' }

export default function ProjectCalculator({ compact = false }) {
  const { t } = useT()
  const [initial, setInitial] = useState(100000)
  const [rate, setRate] = useState(15)
  const [flows, setFlows] = useState([30000, 40000, 45000, 50000, 55000])

  // Точка безубыточности (отдельный расчёт)
  const [fixed, setFixed] = useState(50000)
  const [price, setPrice] = useState(100)
  const [variable, setVariable] = useState(60)

  // Расширенный блок: WACC / CAPM / EIRR
  const [showAdv, setShowAdv] = useState(false)
  const [w, setW] = useState({ equity: 60000, debt: 40000, re: 18, rd: 12, tax: 15 })
  const [cp, setCp] = useState({ rf: 10, beta: 1.2, rm: 20 })
  const [ec, setEc] = useState({ initial: 100000, benefits: [35000, 45000, 50000, 55000, 60000] })

  const waccVal = useMemo(() => wacc(w.equity, w.debt, w.re, w.rd, w.tax), [w])
  const capmVal = useMemo(() => capm(cp.rf, cp.beta, cp.rm), [cp])
  const eirrVal = useMemo(() => eirr(ec.initial, ec.benefits), [ec])

  const analysis = useMemo(
    () => analyzeProject({ initial, ratePct: rate, cashflows: flows }),
    [initial, rate, flows]
  )
  const be = useMemo(() => breakEven(Number(fixed), Number(price), Number(variable)), [fixed, price, variable])

  // Сохранение расчётов и история
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState(false)
  const [history, setHistory] = useState([])

  const loadHistory = () => {
    api.get('/api/calculations').then((d) => setHistory(d.calculations || [])).catch(() => {})
  }
  useEffect(() => { if (!compact) loadHistory() }, [compact])

  const save = async () => {
    setSaving(true)
    try {
      await api.post('/api/calculations', {
        title,
        inputs: { initial, rate, flows, fixed, price, variable },
        results: {
          npv: analysis.metrics.npv.value,
          irr: analysis.metrics.irr.value,
          pi: analysis.metrics.pi.value,
          pp: analysis.metrics.pp.value,
          dpp: analysis.metrics.dpp.value,
          roi: analysis.metrics.roi.value,
          overall: analysis.overall
        }
      })
      setTitle('')
      setSavedAt(true)
      setTimeout(() => setSavedAt(false), 2000)
      loadHistory()
    } catch { /* игнорируем — демо */ } finally { setSaving(false) }
  }

  const loadCalc = (c) => {
    const i = c.inputs || {}
    if (i.initial != null) setInitial(i.initial)
    if (i.rate != null) setRate(i.rate)
    if (Array.isArray(i.flows)) setFlows(i.flows)
    if (i.fixed != null) setFixed(i.fixed)
    if (i.price != null) setPrice(i.price)
    if (i.variable != null) setVariable(i.variable)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const removeCalc = async (id) => {
    try { await api.del(`/api/calculations/${id}`) } catch { /* ignore */ }
    loadHistory()
  }

  const setFlow = (i, v) => setFlows((f) => f.map((x, j) => (j === i ? v : x)))
  const setYears = (n) => {
    n = Math.max(1, Math.min(15, n))
    setFlows((f) => {
      const next = f.slice(0, n)
      while (next.length < n) next.push(0)
      return next
    })
  }

  const fmtYears = (v) => (v == null ? t('calc.notPaid') : `${nf2.format(v)} ${t('calc.years')}`)

  const metrics = [
    { key: 'npv', label: t('calc.m.npv'), hint: t('calc.h.npv'), fmt: (m) => nf.format(m.value), abbr: 'NPV' },
    { key: 'irr', label: t('calc.m.irr'), hint: t('calc.h.irr'), fmt: (m) => (m.value == null ? '—' : `${nf2.format(m.value * 100)}%`), abbr: 'IRR' },
    { key: 'pi', label: t('calc.m.pi'), hint: t('calc.h.pi'), fmt: (m) => nf2.format(m.value), abbr: 'PI' },
    { key: 'pp', label: t('calc.m.pp'), hint: t('calc.h.pp'), fmt: (m) => fmtYears(m.value), abbr: 'PP' },
    { key: 'dpp', label: t('calc.m.dpp'), hint: t('calc.h.dpp'), fmt: (m) => fmtYears(m.value), abbr: 'DPP' },
    { key: 'roi', label: t('calc.m.roi'), hint: t('calc.h.roi'), fmt: (m) => `${nf2.format(m.value)}%`, abbr: 'ROI' }
  ]

  return (
    <div className={compact ? 'space-y-5' : 'grid lg:grid-cols-5 gap-6'}>
      {/* Ввод */}
      <Card className={compact ? 'p-5' : 'p-6 lg:col-span-2 h-fit'}>
        <h3 className="font-semibold text-brand-800 mb-4">{t('calc.inputs')}</h3>
        <div className="space-y-4">
          <Field label={t('calc.initial')}>
            <input type="number" className={inputCls} value={initial}
              onChange={(e) => setInitial(Number(e.target.value))} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('calc.rate')}>
              <input type="number" className={inputCls} value={rate}
                onChange={(e) => setRate(Number(e.target.value))} />
            </Field>
            <Field label={t('calc.horizon')}>
              <input type="number" className={inputCls} value={flows.length}
                onChange={(e) => setYears(Number(e.target.value))} min={1} max={15} />
            </Field>
          </div>

          <div>
            <span className="block text-sm font-medium text-brand-700 mb-2">{t('calc.cashflows')}</span>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {flows.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-14 shrink-0 text-xs text-brand-500">{i + 1}-{t('calc.year')}</span>
                  <input type="number" className={inputCls + ' py-1.5'} value={v}
                    onChange={(e) => setFlow(i, Number(e.target.value))} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Результаты */}
      <div className={compact ? '' : 'lg:col-span-3'}>
        {/* Общий вердикт */}
        <div className={`rounded-2xl p-5 mb-4 flex items-center gap-4 border ${
          analysis.overall === 'good' ? 'bg-emerald-50 border-emerald-200'
            : analysis.overall === 'warn' ? 'bg-amber-50 border-amber-200'
              : 'bg-red-50 border-red-200'
        }`}>
          <div className={`w-12 h-12 rounded-xl grid place-items-center bg-white ${textOf[analysis.overall]}`}>
            <Icon name={analysis.overall === 'good' ? 'badgeCheck' : analysis.overall === 'warn' ? 'shield' : 'shield'} size={26} />
          </div>
          <div>
            <div className={`font-semibold ${textOf[analysis.overall]}`}>{t('calc.overall.' + analysis.overall)}</div>
            <div className="text-xs text-brand-500 mt-0.5">{t('calc.subtitle')}</div>
          </div>
        </div>

        {/* Карточки показателей */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {metrics.map((m) => {
            const md = analysis.metrics[m.key]
            return (
              <Card key={m.key} className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wide text-brand-400">{m.abbr}</span>
                  <Badge tone={toneOf[md.verdict]}>
                    <span className={`w-1.5 h-1.5 rounded-full ${barOf[md.verdict]}`} />
                  </Badge>
                </div>
                <div className={`mt-1 text-xl font-bold ${textOf[md.verdict]}`}>{m.fmt(md)}</div>
                <div className="text-xs text-brand-600 mt-0.5">{m.label}</div>
                <div className="text-[11px] text-brand-400 mt-1">{m.hint}</div>
              </Card>
            )
          })}
        </div>

        {/* Точка безубыточности */}
        <Card className="p-5 mt-4">
          <h3 className="font-semibold text-brand-800 mb-3 flex items-center gap-2">
            <Icon name="chart" size={18} /> {t('calc.be.title')}
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label={t('calc.be.fixed')}>
              <input type="number" className={inputCls + ' py-1.5'} value={fixed} onChange={(e) => setFixed(e.target.value)} />
            </Field>
            <Field label={t('calc.be.price')}>
              <input type="number" className={inputCls + ' py-1.5'} value={price} onChange={(e) => setPrice(e.target.value)} />
            </Field>
            <Field label={t('calc.be.variable')}>
              <input type="number" className={inputCls + ' py-1.5'} value={variable} onChange={(e) => setVariable(e.target.value)} />
            </Field>
          </div>
          <div className="mt-3 text-sm">
            {be == null ? (
              <span className="text-red-600">{t('calc.be.invalid')}</span>
            ) : (
              <span className="text-brand-700">
                {t('calc.be.result')}: <b className="text-brand-900">{nf.format(Math.ceil(be))}</b> {t('calc.be.units')}
              </span>
            )}
          </div>
        </Card>

        {/* Сохранение расчёта и история */}
        {!compact && (
          <Card className="p-5 mt-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[200px]">
                <Field label={t('calc.namePh')}>
                  <input className={inputCls + ' py-1.5'} value={title}
                    onChange={(e) => setTitle(e.target.value)} placeholder={t('calc.namePh')} />
                </Field>
              </div>
              <Button onClick={save} disabled={saving}>
                <Icon name="fileEdit" size={18} /> {savedAt ? t('calc.saved') : t('calc.save')}
              </Button>
            </div>

            <h4 className="font-semibold text-brand-800 text-sm mt-5 mb-2">{t('calc.history')}</h4>
            {history.length === 0 ? (
              <p className="text-sm text-brand-400">{t('calc.historyEmpty')}</p>
            ) : (
              <div className="space-y-2">
                {history.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 text-sm border border-brand-100 rounded-xl px-3 py-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${barOf[c.results?.overall] || 'bg-brand-200'}`} />
                    <span className="flex-1 truncate text-brand-800 font-medium">{c.title}</span>
                    <span className="hidden sm:inline text-brand-500 tabular-nums">
                      NPV {nf.format(c.results?.npv ?? 0)}
                    </span>
                    <span className="text-xs text-brand-400">{String(c.created_at).slice(0, 10)}</span>
                    <button onClick={() => loadCalc(c)} className="text-brand-600 hover:underline">{t('calc.load')}</button>
                    <button onClick={() => removeCalc(c.id)} className="text-red-500 hover:underline">×</button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Расширенный блок: WACC / CAPM / EIRR */}
        <div className="mt-4 border border-brand-100 rounded-2xl overflow-hidden">
          <button
            onClick={() => setShowAdv((v) => !v)}
            className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-brand-700 bg-brand-50 hover:bg-brand-100"
          >
            <Icon name="cpu" size={16} /> {t('calc.adv')}
            <span className={`ml-auto transition-transform ${showAdv ? 'rotate-90' : ''}`}>
              <Icon name="chevron" size={16} />
            </span>
          </button>

          {showAdv && (
            <div className="p-4 bg-white grid md:grid-cols-2 gap-4">
              {/* CAPM */}
              <Card className="p-4">
                <h4 className="font-semibold text-brand-800 text-sm mb-3">{t('calc.capm.title')}</h4>
                <div className="grid grid-cols-3 gap-2">
                  <Field label={t('calc.capm.rf')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={cp.rf} onChange={(e) => setCp({ ...cp, rf: e.target.value })} />
                  </Field>
                  <Field label={t('calc.capm.beta')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={cp.beta} onChange={(e) => setCp({ ...cp, beta: e.target.value })} />
                  </Field>
                  <Field label={t('calc.capm.rm')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={cp.rm} onChange={(e) => setCp({ ...cp, rm: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-lg font-bold text-brand-700">rₑ = {nf2.format(capmVal)}%</span>
                  <Button variant="ghost" className="!py-1.5 !px-3 text-xs" onClick={() => setW({ ...w, re: Number(nf2.format(capmVal)) })}>
                    {t('calc.capm.apply')}
                  </Button>
                </div>
              </Card>

              {/* WACC */}
              <Card className="p-4">
                <h4 className="font-semibold text-brand-800 text-sm mb-3">{t('calc.wacc.title')}</h4>
                <div className="grid grid-cols-2 gap-2">
                  <Field label={t('calc.wacc.equity')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={w.equity} onChange={(e) => setW({ ...w, equity: e.target.value })} />
                  </Field>
                  <Field label={t('calc.wacc.debt')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={w.debt} onChange={(e) => setW({ ...w, debt: e.target.value })} />
                  </Field>
                  <Field label={t('calc.wacc.re')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={w.re} onChange={(e) => setW({ ...w, re: e.target.value })} />
                  </Field>
                  <Field label={t('calc.wacc.rd')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={w.rd} onChange={(e) => setW({ ...w, rd: e.target.value })} />
                  </Field>
                  <Field label={t('calc.wacc.tax')}>
                    <input type="number" className={inputCls + ' py-1.5'} value={w.tax} onChange={(e) => setW({ ...w, tax: e.target.value })} />
                  </Field>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-lg font-bold text-brand-700">WACC = {waccVal == null ? '—' : nf2.format(waccVal) + '%'}</span>
                  <Button variant="ghost" className="!py-1.5 !px-3 text-xs" disabled={waccVal == null}
                    onClick={() => waccVal != null && setRate(Number(nf2.format(waccVal)))}>
                    {t('calc.wacc.apply')}
                  </Button>
                </div>
              </Card>

              {/* EIRR */}
              <Card className="p-4 md:col-span-2">
                <h4 className="font-semibold text-brand-800 text-sm">{t('calc.eirr.title')}</h4>
                <p className="text-xs text-brand-400 mb-3">{t('calc.eirr.desc')}</p>
                <div className="grid sm:grid-cols-6 gap-2 items-end">
                  <div className="sm:col-span-2">
                    <Field label={t('calc.eirr.initial')}>
                      <input type="number" className={inputCls + ' py-1.5'} value={ec.initial} onChange={(e) => setEc({ ...ec, initial: Number(e.target.value) })} />
                    </Field>
                  </div>
                  {ec.benefits.map((v, i) => (
                    <Field key={i} label={`${i + 1}-${t('calc.year')}`}>
                      <input type="number" className={inputCls + ' py-1.5'} value={v}
                        onChange={(e) => setEc({ ...ec, benefits: ec.benefits.map((x, j) => (j === i ? Number(e.target.value) : x)) })} />
                    </Field>
                  ))}
                </div>
                <div className="mt-3">
                  <Badge tone={eirrVal == null ? 'red' : eirrVal >= 0.12 ? 'green' : 'amber'}>
                    {t('calc.eirr.result')}: {eirrVal == null ? '—' : nf2.format(eirrVal * 100) + '%'}
                    {eirrVal != null && eirrVal >= 0.12 ? ' ✓ ≥ 12%' : eirrVal != null ? ' · < 12%' : ''}
                  </Badge>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
