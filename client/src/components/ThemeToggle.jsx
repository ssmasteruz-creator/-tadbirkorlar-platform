import { useState, useEffect } from 'react'
import Icon from './Icons'

// Переключатель светлой/тёмной темы. Хранит выбор в localStorage,
// класс `dark` на <html> ставится ранним скриптом в index.html и здесь.
export default function ThemeToggle() {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch { /* ignore */ }
  }, [dark])

  return (
    <button
      onClick={() => setDark((d) => !d)}
      aria-label="Theme"
      className="w-9 h-9 grid place-items-center rounded-lg border border-brand-200 text-brand-600 hover:bg-brand-50"
    >
      <Icon name={dark ? 'sun' : 'moon'} size={18} />
    </button>
  )
}
