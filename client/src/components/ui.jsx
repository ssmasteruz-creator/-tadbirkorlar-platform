// Небольшие переиспользуемые UI-примитивы.

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-brand-100 ${className}`}>
      {children}
    </div>
  )
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    ghost: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
    outline: 'border border-brand-200 text-brand-700 hover:bg-brand-50'
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-brand-700 mb-1">{label}</span>
      {children}
    </label>
  )
}

export const inputCls =
  'w-full px-3 py-2.5 rounded-xl border border-brand-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-400'

export function Badge({ children, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-700 border-brand-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    red: 'bg-red-50 text-red-700 border-red-100'
  }
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Spinner({ label }) {
  return (
    <div className="flex items-center justify-center gap-3 py-8 text-brand-500">
      <span className="w-5 h-5 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      {label}
    </div>
  )
}

export function KpiCard({ icon, value, label, tone = 'brand' }) {
  const tones = {
    brand: { text: 'text-brand-700', chip: 'bg-brand-50 text-brand-600' },
    green: { text: 'text-emerald-600', chip: 'bg-emerald-50 text-emerald-600' },
    amber: { text: 'text-amber-600', chip: 'bg-amber-50 text-amber-600' }
  }
  const c = tones[tone] || tones.brand
  return (
    <Card className="p-5">
      <div className={`w-10 h-10 rounded-xl grid place-items-center ${c.chip}`}>{icon}</div>
      <div className={`mt-3 text-3xl font-bold ${c.text}`}>{value}</div>
      <div className="mt-1 text-sm text-brand-500">{label}</div>
    </Card>
  )
}

// Горизонтальная столбчатая диаграмма (без внешних библиотек).
export function BarList({ data, labelFn }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.key} className="flex items-center gap-3">
          <div className="w-32 shrink-0 text-sm text-brand-600 truncate">{labelFn ? labelFn(d.key) : d.key}</div>
          <div className="flex-1 bg-brand-50 rounded-full h-4 overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
          <div className="w-8 text-right text-sm font-medium text-brand-700">{d.value}</div>
        </div>
      ))}
    </div>
  )
}
