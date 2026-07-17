import { useT } from '../i18n'

// steps: массив ключей i18n; current: индекс активного (0-based).
export default function Stepper({ steps, current }) {
  const { t } = useT()
  return (
    <ol className="flex items-center w-full overflow-x-auto pb-2">
      {steps.map((key, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={key} className="flex items-center flex-1 min-w-[92px] last:flex-none">
            <div className="flex flex-col items-center">
              <span
                className={`w-9 h-9 rounded-full grid place-items-center text-sm font-semibold border-2 ${
                  done ? 'bg-emerald-500 border-emerald-500 text-white'
                    : active ? 'bg-brand-600 border-brand-600 text-white'
                      : 'bg-white border-brand-200 text-brand-400'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className={`mt-1 text-[11px] text-center ${active ? 'text-brand-700 font-medium' : 'text-brand-400'}`}>
                {t(key)}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 ${done ? 'bg-emerald-400' : 'bg-brand-100'}`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}
