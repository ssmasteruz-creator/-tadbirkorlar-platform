// Тайл-картограмма регионов Узбекистана: каждый регион — плитка,
// расположенная примерно по географии, цвет = плотность (choropleth).
// Клик по региону выбирает его. Без внешних гео-данных — надёжно офлайн.

// Позиции плиток в сетке 7×4 (col,row) + короткая подпись.
const LAYOUT = {
  'Qoraqalpog‘iston': { c: 0, r: 0, short: 'Qoraqalp.' },
  'Navoiy': { c: 1, r: 0, short: 'Navoiy' },
  'Jizzax': { c: 3, r: 0, short: 'Jizzax' },
  'Toshkent viloyati': { c: 4, r: 0, short: 'Toshkent v.' },
  'Namangan': { c: 5, r: 0, short: 'Namangan' },
  'Andijon': { c: 6, r: 0, short: 'Andijon' },
  'Xorazm': { c: 0, r: 1, short: 'Xorazm' },
  'Buxoro': { c: 1, r: 1, short: 'Buxoro' },
  'Samarqand': { c: 2, r: 1, short: 'Samarqand' },
  'Sirdaryo': { c: 3, r: 1, short: 'Sirdaryo' },
  'Toshkent': { c: 4, r: 1, short: 'Toshkent' },
  'Farg‘ona': { c: 5, r: 1, short: 'Farg‘ona' },
  'Qashqadaryo': { c: 2, r: 2, short: 'Qashqadaryo' },
  'Surxondaryo': { c: 2, r: 3, short: 'Surxondaryo' }
}

// 5 оттенков фирменного синего от светлого к тёмному.
const SHADES = ['#e3edf9', '#b3cdec', '#82abdd', '#4f83c9', '#1f4c93']

function shadeFor(ratio) {
  if (ratio <= 0) return '#f1f5fb'
  const i = Math.min(SHADES.length - 1, Math.floor(ratio * SHADES.length))
  return SHADES[i]
}

export default function RegionMap({ data, selected, onSelect }) {
  const map = new Map(data.map((d) => [d.key, d.value]))
  const max = Math.max(1, ...data.map((d) => d.value))

  return (
    <div>
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: 'repeat(7, 1fr)', gridAutoRows: '1fr' }}
      >
        {Object.entries(LAYOUT).map(([name, pos]) => {
          const value = map.get(name) || 0
          const ratio = value / max
          const bg = shadeFor(ratio)
          const active = selected === name
          const light = ratio >= 0.6
          return (
            <button
              key={name}
              onClick={() => onSelect?.(active ? null : name)}
              title={`${name}: ${value}`}
              className={`aspect-square rounded-lg p-1.5 flex flex-col justify-between text-left transition
                ${active ? 'ring-2 ring-brand-700 ring-offset-1' : 'hover:brightness-95'}`}
              style={{ gridColumn: pos.c + 1, gridRow: pos.r + 1, background: bg }}
            >
              <span className="text-[9px] leading-tight font-medium"
                style={{ color: light ? 'rgba(255,255,255,0.9)' : '#173257' }}>
                {pos.short}
              </span>
              <span className="text-sm font-bold" style={{ color: light ? '#fff' : '#173257' }}>{value}</span>
            </button>
          )
        })}
      </div>

      {/* Легенда шкалы */}
      <div className="mt-3 flex items-center gap-2 text-[11px] text-brand-400">
        <span>0</span>
        <div className="flex-1 flex rounded overflow-hidden h-2">
          {SHADES.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
        </div>
        <span>{max}</span>
      </div>
    </div>
  )
}
