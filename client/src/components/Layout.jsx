import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { useT } from '../i18n'
import LangSwitch from './LangSwitch'
import ChatBot from './ChatBot'
import Emblem from './Emblem'

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { t } = useT()
  const navigate = useNavigate()

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  const linkCls = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-brand-600 hover:bg-brand-50'
    }`

  const isEntrepreneur = user && ['entrepreneur'].includes(user.role)
  const isGov = user && ['gov', 'operator'].includes(user.role)

  return (
    <div className="min-h-full flex flex-col">
      {/* Государственная лента-триколор */}
      <div className="h-1 bg-gradient-to-r from-sky-500 via-white to-emerald-500" />

      <header className="bg-white/90 backdrop-blur border-b border-brand-100 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-[68px] flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <Emblem size={40} />
            <span className="hidden sm:block leading-tight border-l border-brand-100 pl-2.5">
              <span className="block text-[10px] uppercase tracking-wider text-brand-400">{t('app.country')}</span>
              <span className="block text-[13px] font-bold text-brand-800 max-w-[220px]">{t('app.title')}</span>
            </span>
          </Link>

          <nav className="flex items-center gap-0.5 ml-auto mr-1 overflow-x-auto">
            <NavLink to="/" className={linkCls} end>{t('nav.home')}</NavLink>
            {user && <NavLink to="/register" className={linkCls}>{t('nav.register')}</NavLink>}
            {(isEntrepreneur || (user && !isGov)) && <NavLink to="/cabinet" className={linkCls}>{t('nav.cabinet')}</NavLink>}
            {user && !isGov && <NavLink to="/calculator" className={linkCls}>{t('nav.calculator')}</NavLink>}
            {isGov && <NavLink to="/dashboard" className={linkCls}>{t('nav.dashboard')}</NavLink>}
          </nav>

          <div className="flex items-center gap-3 shrink-0 pl-2 border-l border-brand-100">
            <LangSwitch />
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-brand-600 hidden md:block">{user.full_name}</span>
                <button onClick={onLogout} className="text-sm px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100">
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-sm px-3 py-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700">
                {t('nav.login')}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">{children}</main>

      <footer className="border-t border-brand-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-5 flex items-center gap-3 text-brand-400">
          <Emblem size={30} className="opacity-70 shrink-0" />
          <div className="text-xs">
            <div className="font-medium text-brand-500">{t('app.country')} · {t('app.title')}</div>
            <div>Raqamlashtirish — ochiqlik, shaffoflik va raqobatni kuchaytiradi · demo prototip</div>
          </div>
        </div>
      </footer>

      {user && <ChatBot />}
    </div>
  )
}
