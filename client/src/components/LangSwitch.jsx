import { useLang } from '../i18n'

export default function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className="inline-flex rounded-lg border border-brand-200 overflow-hidden text-sm">
      {['uz', 'ru'].map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`px-2.5 py-1 font-medium ${
            lang === l ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 hover:bg-brand-50'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
