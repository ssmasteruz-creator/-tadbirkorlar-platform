import { useState, useEffect } from 'react'
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth'
import { useT } from '../i18n'
import LangSwitch from './LangSwitch'
import ThemeToggle from './ThemeToggle'
import ChatBot from './ChatBot'
import Emblem from './Emblem'
import Icon from './Icons'

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { t } = useT()
  const navigate = useNavigate()
  const location = useLocation()
  const [menu, setMenu] = useState(false)

  // Закрывать мобильное меню при переходе на другую страницу
  useEffect(() => { setMenu(false) }, [location.pathname])

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  const linkCls = ({ isActive }) =>
    `block px-3 py-2.5 lg:py-2 rounded-lg text-sm font-medium ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-brand-600 hover:bg-brand-50'
    }`

  const isEntrepreneur = user && ['entrepreneur'].includes(user.role)
  const isGov = user && ['gov', 'operator'].includes(user.role)

  // Один список ссылок — используется и в десктопном меню, и в мобильном
  const navLinks = (
    <>
      <NavLink to="/" className={linkCls} end>{t('nav.home')}</NavLink>
      <NavLink to="/about" className={linkCls}>{t('nav.about')}</NavLink>
      <NavLink to="/registry" className={linkCls}>{t('nav.registry')}</NavLink>
      {user && <NavLink to="/register" className={linkCls}>{t('nav.register')}</NavLink>}
      {(isEntrepreneur || (user && !isGov)) && <NavLink to="/cabinet" className={linkCls}>{t('nav.cabinet')}</NavLink>}
      {user && !isGov && <NavLink to="/calculator" className={linkCls}>{t('nav.calculator')}</NavLink>}
      {isGov && <NavLink to="/dashboard" className={linkCls}>{t('nav.dashboard')}</NavLink>}
      {isGov && <NavLink to="/agencies" className={linkCls}>{t('nav.agencies')}</NavLink>}
    </>
  )

  return (
    <div className="min-h-full flex flex-col">
      {/* Государственная лента-триколор */}
      <div className="h-1 bg-gradient-to-r from-sky-500 via-white to-emerald-500 print:hidden" />

      <header className="bg-white/90 backdrop-blur border-b border-brand-100 sticky top-0 z-20 print:hidden">
        <div className="max-w-6xl mx-auto px-4 h-[68px] flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <Emblem size={40} />
            <span className="hidden sm:block leading-tight border-l border-brand-100 pl-2.5">
              <span className="block text-[10px] uppercase tracking-wider text-brand-400">{t('app.country')}</span>
              <span className="block text-[15px] font-bold text-brand-800">{t('app.short')}</span>
              <span className="block text-[10px] text-brand-400">{t('app.operator')}</span>
            </span>
          </Link>

          {/* Меню — на десктопе в строку */}
          <nav className="hidden lg:flex items-center gap-0.5 ml-auto mr-1">
            {navLinks}
          </nav>

          <div className="flex items-center gap-2 shrink-0 ml-auto lg:ml-0 lg:pl-2 lg:border-l border-brand-100">
            <ThemeToggle />
            <LangSwitch />
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-brand-600 hidden xl:block">{user.full_name}</span>
                <button onClick={onLogout} className="hidden sm:block text-sm px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100">
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-sm px-3 py-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700">
                {t('nav.login')}
              </Link>
            )}

            {/* Бургер — на мобильных */}
            <button
              onClick={() => setMenu((m) => !m)}
              className="lg:hidden w-10 h-10 grid place-items-center rounded-lg text-brand-700 hover:bg-brand-50"
              aria-label="Menu"
              aria-expanded={menu}
            >
              <Icon name={menu ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>

        {/* Выпадающее мобильное меню */}
        {menu && (
          <div className="lg:hidden border-t border-brand-100 bg-white px-4 py-3 space-y-1 shadow-sm">
            {navLinks}
            {user && (
              <button onClick={onLogout}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-brand-600 hover:bg-brand-50">
                {t('nav.logout')} · {user.full_name}
              </button>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">{children}</main>

      <footer className="border-t border-brand-100 bg-white print:hidden">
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
