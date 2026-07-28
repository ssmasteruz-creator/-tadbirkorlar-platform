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

// График динамики (area + линия + точки) на чистом SVG.
export function AreaChart({ data, height = 180, labelFn }) {
  if (!data?.length) return null
  const W = 720
  const H = height
  const padL = 34
  const padB = 24
  const padT = 10
  const max = Math.max(1, ...data.map((d) => d.value))
  const stepX = data.length > 1 ? (W - padL - 10) / (data.length - 1) : 0
  const x = (i) => padL + i * stepX
  const y = (v) => padT + (1 - v / max) * (H - padT - padB)

  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(d.value)}`).join(' ')
  const area = `${line} L ${x(data.length - 1)} ${H - padB} L ${x(0)} ${H - padB} Z`
  const ticks = [0, Math.round(max / 2), max]

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img">
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f63b0" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#2f63b0" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* сетка и подписи оси Y */}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - 6} y1={y(t)} y2={y(t)} stroke="#e6eef8" strokeWidth="1" />
          <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#82abdd">{t}</text>
        </g>
      ))}
      <path d={area} fill="url(#areaFill)" />
      <path d={line} fill="none" stroke="#1f4c93" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <g key={d.key ?? i}>
          <circle cx={x(i)} cy={y(d.value)} r="3.5" fill="#fff" stroke="#1f4c93" strokeWidth="2" />
          <title>{`${labelFn ? labelFn(d.key) : d.key}: ${d.value}`}</title>
        </g>
      ))}
      {/* подписи оси X — через одну, чтобы не наезжали */}
      {data.map((d, i) => (
        (data.length <= 8 || i % 2 === 0) && (
          <text key={'x' + i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="9.5" fill="#82abdd">
            {labelFn ? labelFn(d.key) : d.key}
          </text>
        )
      ))}
    </svg>
  )
}

// Кольцевая диаграмма долей (donut) на чистом SVG.
export function Donut({ data, size = 170, colors }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const R = size / 2
  const r = R - 16
  const C = 2 * Math.PI * r
  let offset = 0
  const palette = colors || ['#1f4c93', '#2f63b0', '#4f83c9', '#82abdd', '#b3cdec', '#0f766e', '#0891b2', '#7c3aed']
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img">
      <g transform={`rotate(-90 ${R} ${R})`}>
        {data.map((d, i) => {
          const frac = d.value / total
          const dash = `${frac * C} ${C - frac * C}`
          const el = (
            <circle key={d.key} cx={R} cy={R} r={r} fill="none"
              stroke={palette[i % palette.length]} strokeWidth="22"
              strokeDasharray={dash} strokeDashoffset={-offset} />
          )
          offset += frac * C
          return el
        })}
      </g>
      <text x={R} y={R - 2} textAnchor="middle" fontSize="22" fontWeight="700" fill="#173257">{total}</text>
      <text x={R} y={R + 16} textAnchor="middle" fontSize="10" fill="#82abdd">100%</text>
    </svg>
  )
}

// Звёзды: интерактивная оценка (onRate) или только показ (readOnly).
export function Stars({ value = 0, onRate, size = 20, readOnly = false }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onRate?.(n)}
          className={readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition'}
          aria-label={`${n}`}
        >
          <svg width={size} height={size} viewBox="0 0 24 24"
            fill={n <= Math.round(value) ? '#f59e0b' : 'none'}
            stroke={n <= Math.round(value) ? '#f59e0b' : '#cbd5e1'} strokeWidth="1.5">
            <path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 17l-5.4 2.6 1-6L3.3 9.4l6-.9L12 3z" />
          </svg>
        </button>
      ))}
    </div>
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
