import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useT, SECTORS, REGIONS } from '../i18n'
import { Card, Button, Field, inputCls, Badge, Spinner } from '../components/ui'
import Stepper from '../components/Stepper'
import Qr from '../components/Qr'
import Icon from '../components/Icons'
import ProjectCalculator from '../components/ProjectCalculator'
import { MODULE_CONTENT } from '../lib/module-content'

const STEP_KEYS = ['wizard.s1', 'wizard.s2', 'wizard.s3', 'wizard.s4', 'wizard.s5', 'wizard.s6']

export default function Wizard() {
  const { t, tObj, lang } = useT()
  const tArr = (obj) => (obj ? (lang === 'uz' ? obj.uz : obj.ru) : [])
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const [showCalc, setShowCalc] = useState(false)
  const [openModule, setOpenModule] = useState(null)

  const [appId, setAppId] = useState(null)
  const [form, setForm] = useState({ business_idea: '', region: REGIONS[0], sector: 'it' })
  const [report, setReport] = useState(null)
  const [modules, setModules] = useState([])
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [testResult, setTestResult] = useState(null)
  const [cert, setCert] = useState(null)
  const [enterprise, setEnterprise] = useState(null)

  const show = (fn) => async (...a) => {
    setErr(null); setBusy(true)
    try { await fn(...a) } catch (e) { setErr(tObj({ uz: e.message_uz, ru: e.message_ru }) || 'Error') }
    finally { setBusy(false) }
  }

  // Шаг 1 → создать заявку
  const submitApp = show(async () => {
    const { application } = await api.post('/api/registration', form)
    setAppId(application.id)
    const { report } = await api.post(`/api/registration/${application.id}/ai`)
    setReport(report)
    setStep(1)
  })

  // Шаг 2 → к обучению
  const toTraining = show(async () => {
    const { modules } = await api.get(`/api/registration/${appId}/training`)
    setModules(modules)
    setStep(2)
  })

  // Шаг 3 → завершить обучение
  const completeTraining = show(async () => {
    await api.post(`/api/registration/${appId}/training/complete`, { modules_done: modules.length })
    const { questions } = await api.get(`/api/registration/${appId}/test?lang=${lang}`)
    setQuestions(questions)
    setStep(3)
  })

  // Шаг 4 → отправить тест
  const submitTest = show(async () => {
    const res = await api.post(`/api/registration/${appId}/test`, { answers })
    setTestResult(res)
    if (res.passed) setStep(4)
  })

  // Шаг 5 → выдать сертификат
  const issueCert = show(async () => {
    const { certificate } = await api.post(`/api/registration/${appId}/certificate`)
    setCert(certificate)
    setStep(5)
  })

  // Шаг 6 → зарегистрировать субъект
  const register = show(async () => {
    const { enterprise } = await api.post(`/api/registration/${appId}/register`)
    setEnterprise(enterprise)
  })

  // --- Демо-тур: автоматически проходит все 6 шагов (для презентации) ---
  const [tour, setTour] = useState(false)
  const DEMO_IDEAS = [
    { business_idea: 'Onlayn IT xizmatlari va veb-saytlar studiyasi', sector: 'it', region: 'Toshkent' },
    { business_idea: 'Milliy taomlar kafesi va yetkazib berish xizmati', sector: 'food', region: 'Samarqand' },
    { business_idea: 'Issiqxonada sabzavot yetishtirish', sector: 'agro', region: 'Farg‘ona' }
  ]
  const pause = (ms) => new Promise((r) => setTimeout(r, ms))

  const runTour = async () => {
    if (tour) return
    setTour(true); setErr(null)
    try {
      const demo = DEMO_IDEAS[Math.floor(Math.random() * DEMO_IDEAS.length)]
      setForm(demo)
      await pause(900)

      setBusy(true)
      const { application } = await api.post('/api/registration', demo)
      const { report } = await api.post(`/api/registration/${application.id}/ai`)
      setReport(report); setBusy(false); setStep(1)
      await pause(2200)

      setBusy(true)
      const { modules } = await api.get(`/api/registration/${application.id}/training`)
      setModules(modules); setBusy(false); setStep(2)
      await pause(1800)

      setBusy(true)
      await api.post(`/api/registration/${application.id}/training/complete`, { modules_done: modules.length })
      const { questions } = await api.get(`/api/registration/${application.id}/test?lang=${lang}`)
      setQuestions(questions); setBusy(false); setStep(3)
      await pause(1200)

      // Правильные ответы демо-теста
      const demoAnswers = { q1: 1, q2: 1, q3: 0, q4: 1, q5: 1, q6: 1, q7: 1, q8: 1 }
      for (const [k, v] of Object.entries(demoAnswers)) {
        setAnswers((a) => ({ ...a, [k]: v }))
        await pause(120)
      }
      await pause(500)

      setBusy(true)
      const res = await api.post(`/api/registration/${application.id}/test`, { answers: demoAnswers })
      setTestResult(res); setBusy(false)
      await pause(1200)
      setStep(4)

      setBusy(true)
      const { certificate } = await api.post(`/api/registration/${application.id}/certificate`)
      setCert(certificate); setBusy(false); setStep(5)
      await pause(2000)

      setBusy(true)
      const { enterprise } = await api.post(`/api/registration/${application.id}/register`)
      setEnterprise(enterprise); setBusy(false)
      setAppId(application.id)
    } catch (e) {
      setErr(tObj({ uz: e.message_uz, ru: e.message_ru }) || 'Error')
      setBusy(false)
    } finally {
      setTour(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-800">{t('wizard.title')}</h1>
        {step === 0 && !enterprise && (
          <button onClick={runTour} disabled={tour}
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-xl border border-brand-200 text-brand-700 hover:bg-brand-50 disabled:opacity-60">
            <Icon name="bolt" size={16} />
            {tour ? t('tour.running') : t('tour.start')}
          </button>
        )}
      </div>
      <Stepper steps={STEP_KEYS} current={step} />
      {tour && (
        <div className="rounded-xl bg-brand-50 border border-brand-100 px-4 py-2.5 text-sm text-brand-700 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          {t('tour.hint')}
        </div>
      )}

      <Card className="p-6">
        {err && <p className="mb-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{err}</p>}
        {busy && <Spinner label={t('common.loading')} />}

        {!busy && step === 0 && (
          <div className="space-y-4">
            <Field label={t('step1.idea')}>
              <textarea rows={3} className={inputCls} value={form.business_idea}
                onChange={(e) => setForm({ ...form, business_idea: e.target.value })}
                placeholder={t('step1.ideaPh')} />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label={t('step1.region')}>
                <select className={inputCls} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
                  {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
              <Field label={t('step1.sector')}>
                <select className={inputCls} value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
                  {SECTORS.map((s) => <option key={s.value} value={s.value}>{tObj(s)}</option>)}
                </select>
              </Field>
            </div>
            <Button onClick={submitApp} disabled={!form.business_idea.trim()}>{t('common.next')} →</Button>
          </div>
        )}

        {!busy && step === 1 && report && (
          <div className="space-y-4">
            <p className="text-brand-600">{t('step2.model')}</p>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-brand-50 p-4 text-center">
                <div className="text-3xl font-bold text-brand-700">{report.market_score}</div>
                <div className="text-xs text-brand-500 mt-1">{t('step2.market')}</div>
              </div>
              <div className="rounded-xl bg-brand-50 p-4 text-center flex flex-col items-center justify-center">
                <Badge tone={report.risk_level === 'low' ? 'green' : report.risk_level === 'high' ? 'red' : 'amber'}>
                  {t('risk.' + report.risk_level)}
                </Badge>
                <div className="text-xs text-brand-500 mt-2">{t('step2.risk')}</div>
              </div>
              <div className="rounded-xl bg-brand-50 p-4">
                <div className="text-sm font-semibold text-brand-700">{report.recommended_model.ownership}</div>
                <div className="text-xs text-brand-500 mt-1">{tObj(report.recommended_model.tax_regime)}</div>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-brand-700 mb-1">{t('step2.steps')}:</p>
              <ul className="list-disc list-inside text-sm text-brand-600 space-y-0.5">
                {report.recommended_model.startup_steps.map((s, i) => <li key={i}>{tObj(s)}</li>)}
              </ul>
            </div>
            <p className="text-sm text-brand-500 italic">{tObj(report.recommended_model.note)}</p>

            {/* Необязательный финансовый анализ проекта */}
            <div className="border border-brand-100 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowCalc((v) => !v)}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-brand-700 bg-brand-50 hover:bg-brand-100"
              >
                <Icon name="chart" size={16} />
                {t('calc.wizardCta')}
                <span className={`ml-auto transition-transform ${showCalc ? 'rotate-90' : ''}`}>
                  <Icon name="chevron" size={16} />
                </span>
              </button>
              {showCalc && (
                <div className="p-4 bg-white">
                  <ProjectCalculator compact />
                </div>
              )}
            </div>

            <Button onClick={toTraining}>{t('common.next')} →</Button>
          </div>
        )}

        {!busy && step === 2 && (
          <div className="space-y-4">
            <p className="text-brand-600">{t('step3.desc')} · {modules.length} {t('step3.hours') === 'ч' ? 'модулей' : 'modul'}</p>
            <div className="grid sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
              {modules.map((m) => {
                const lesson = MODULE_CONTENT[m.code]
                const open = openModule === m.id
                return (
                  <div key={m.id} className="rounded-lg border border-brand-100 overflow-hidden h-fit">
                    <button
                      onClick={() => setOpenModule(open ? null : m.id)}
                      className="w-full flex items-center gap-2 text-sm px-3 py-2 hover:bg-brand-50 text-left"
                    >
                      <span className="text-emerald-500">✓</span>
                      <span className="text-brand-700">{tObj({ uz: m.title_uz, ru: m.title_ru })}</span>
                      <span className="ml-auto text-xs text-brand-400">{m.hours} {t('step3.hours')}</span>
                      {lesson && <Icon name="chevron" size={13} className={`text-brand-300 transition-transform ${open ? 'rotate-90' : ''}`} />}
                    </button>
                    {open && lesson && (
                      <ul className="px-4 pb-3 pt-1 space-y-1 bg-brand-50/50">
                        {tArr(lesson).map((b, i) => (
                          <li key={i} className="text-xs text-brand-600 flex gap-1.5">
                            <span className="text-brand-400">•</span>{b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
            <Button onClick={completeTraining}>{t('step3.complete')} →</Button>
          </div>
        )}

        {!busy && step === 3 && (
          <div className="space-y-4">
            <p className="text-brand-600">{t('step4.desc')}</p>
            <div className="space-y-4">
              {questions.map((q, qi) => (
                <div key={q.id}>
                  <p className="text-sm font-medium text-brand-800">{qi + 1}. {q.text}</p>
                  <div className="mt-2 grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className={`flex items-center gap-2 text-sm rounded-lg border px-3 py-2 cursor-pointer ${
                        answers[q.id] === oi ? 'border-brand-500 bg-brand-50' : 'border-brand-100 hover:bg-brand-50'
                      }`}>
                        <input type="radio" name={q.id} checked={answers[q.id] === oi}
                          onChange={() => setAnswers({ ...answers, [q.id]: oi })} />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {testResult && !testResult.passed && (
              <p className="text-sm text-red-600">{t('step4.failed')} · {testResult.score}%</p>
            )}
            <Button onClick={submitTest} disabled={Object.keys(answers).length < questions.length}>
              {t('step4.submit')}
            </Button>
          </div>
        )}

        {!busy && step === 4 && (
          <div className="space-y-4 text-center">
            <p className="text-emerald-600 font-medium">{t('step4.passed')} · {testResult?.score}%</p>
            <p className="text-brand-600">{t('step5.desc')}</p>
            <Button onClick={issueCert}>{t('step5.issue')}</Button>
          </div>
        )}

        {!busy && step === 5 && cert && (
          <div className="space-y-5">
            {!enterprise ? (
              <>
                <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 text-white p-6">
                  <Qr value={cert.qr_payload} />
                  <div>
                    <div className="text-sm text-brand-100">{t('step5.desc')}</div>
                    <div className="text-2xl font-bold mt-1">{cert.number}</div>
                    <div className="text-xs text-brand-100 mt-2">QR · {t('step5.number')}</div>
                  </div>
                </div>
                <p className="text-brand-600">{t('step6.desc')}</p>
                <Button onClick={register}>{t('step6.run')} →</Button>
              </>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 grid place-items-center mx-auto">
                  <Icon name="shield" size={34} />
                </div>
                <p className="text-lg font-semibold text-emerald-600">{t('step6.done')}</p>
                <div className="text-left rounded-xl bg-brand-50 p-4 text-sm space-y-1 max-w-md mx-auto">
                  <Row label={t('ent.name')} value={enterprise.name} />
                  <Row label={t('ent.tin')} value={enterprise.tin} />
                  <Row label={t('ent.bank')} value={enterprise.bank_account} />
                  <Row label={t('ent.stat')} value={enterprise.stat_code} />
                  <Row label={t('ent.eds')} value={enterprise.eds_serial} />
                </div>
                <Button onClick={() => navigate('/cabinet')}>{t('step6.toCabinet')} →</Button>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-brand-500">{label}</span>
      <span className="font-mono text-brand-800">{value}</span>
    </div>
  )
}
