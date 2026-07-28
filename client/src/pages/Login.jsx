import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth'
import { useT } from '../i18n'
import { Card, Button, Field, inputCls } from '../components/ui'
import Emblem from '../components/Emblem'

const DEMO = [
  { pinfl: '30112199010011', name: 'Alisher Karimov', label: { uz: 'Fuqaro', ru: 'Гражданин' } },
  { pinfl: '30101198005015', name: 'Operator', label: { uz: 'Operator', ru: 'Оператор' } },
  { pinfl: '30101199007022', name: 'Gov', label: { uz: 'Nazoratchi', ru: 'Надзор' } },
  { pinfl: '30101199007033', name: 'Soliq', label: { uz: 'Soliq qo‘mitasi', ru: 'Налоговый комитет' } }
]

export default function Login() {
  const { t, tObj } = useT()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [pinfl, setPinfl] = useState('')
  const [name, setName] = useState('')
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)

  const dest = location.state?.from || '/register'

  const doLogin = async (p, n) => {
    setErr(null)
    setBusy(true)
    try {
      const user = await login(p, n)
      navigate(['gov', 'operator'].includes(user.role) ? '/dashboard' : dest)
    } catch (e2) {
      setErr(tObj({ uz: e2.message_uz, ru: e2.message_ru }) || 'Error')
    } finally {
      setBusy(false)
    }
  }
  const submit = (e) => { e.preventDefault(); doLogin(pinfl, name) }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-6">
        <Emblem size={72} className="mx-auto" />
        <div className="mt-2 text-[11px] uppercase tracking-widest text-brand-400">{t('app.country')}</div>
        <div className="text-sm font-semibold text-brand-800">{t('app.title')}</div>
      </div>
      <Card className="p-8">
        <h1 className="text-xl font-bold text-brand-800">{t('login.title')}</h1>
        <p className="text-sm text-brand-400 mt-1">{t('login.hint')}</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label={t('login.pinfl')}>
            <input
              className={inputCls}
              value={pinfl}
              onChange={(e) => setPinfl(e.target.value.replace(/\D/g, '').slice(0, 14))}
              placeholder="30112199010011"
              inputMode="numeric"
            />
          </Field>
          <Field label={t('login.name')}>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ism Familiya" />
          </Field>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? t('common.loading') : t('login.submit')}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-brand-100">
          <p className="text-xs text-brand-400 mb-2">{t('login.demo')}:</p>
          <div className="flex flex-wrap gap-2">
            {DEMO.map((d) => (
              <button
                key={d.pinfl}
                onClick={() => doLogin(d.pinfl, d.name)}
                disabled={busy}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 disabled:opacity-50"
              >
                {tObj(d.label)}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
