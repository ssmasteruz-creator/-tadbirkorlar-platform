// Профессиональный набор линейных иконок (единый стиль, stroke=currentColor).
// Используются вместо эмодзи по всему интерфейсу.

const S = ({ children, size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {children}
  </svg>
)

const PATHS = {
  // Принципы
  landmark: (
    <>
      <line x1="3" y1="21" x2="21" y2="21" />
      <line x1="4" y1="10" x2="4" y2="18" />
      <line x1="9" y1="10" x2="9" y2="18" />
      <line x1="15" y1="10" x2="15" y2="18" />
      <line x1="20" y1="10" x2="20" y2="18" />
      <path d="M12 3 21 8H3z" />
    </>
  ),
  layers: (
    <>
      <path d="M12 2 3 7l9 5 9-5-9-5z" />
      <path d="M3 12l9 5 9-5" />
      <path d="M3 17l9 5 9-5" />
    </>
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 9h6v6H9z" />
      <path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" />
    </>
  ),
  bolt: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />,

  // Услуги
  flame: (
    <>
      <path d="M13 2c.8 3-1.5 4-2.5 6-1 2 .5 4 1.5 4 1.2 0 2-1 2-2.2 2 1.5 2.5 3 2.5 4.2a4.5 4.5 0 0 1-9 0C7 15 9 12 9.5 10 10.2 7 11.5 4.5 13 2z" />
    </>
  ),
  droplet: <path d="M12 3s6 6 6 10a6 6 0 0 1-12 0c0-4 6-10 6-10z" />,
  waves: (
    <>
      <path d="M2 8c2 0 2-1.5 4-1.5S8 8 10 8s2-1.5 4-1.5S16 8 18 8s2-1.5 4-1.5" />
      <path d="M2 13c2 0 2-1.5 4-1.5S8 13 10 13s2-1.5 4-1.5S16 13 18 13s2-1.5 4-1.5" />
      <path d="M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5S16 18 18 18s2-1.5 4-1.5" />
    </>
  ),
  map: (
    <>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
      <line x1="9" y1="4" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="20" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
      <path d="M12 8S10.5 3 8 3 5 6 12 8zM12 8s1.5-5 4-5 3 3-4 5z" />
    </>
  ),
  bank: (
    <>
      <path d="M3 10 12 4l9 6" />
      <line x1="4" y1="10" x2="4" y2="19" />
      <line x1="9" y1="10" x2="9" y2="19" />
      <line x1="15" y1="10" x2="15" y2="19" />
      <line x1="20" y1="10" x2="20" y2="19" />
      <line x1="3" y1="21" x2="21" y2="21" />
    </>
  ),
  ship: (
    <>
      <path d="M3 15l1.5 5a2 2 0 0 0 2 1.5h11a2 2 0 0 0 2-1.5L21 15" />
      <path d="M5 15V9h14v6" />
      <line x1="12" y1="4" x2="12" y2="9" />
      <path d="M3 15l9-3 9 3" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <line x1="8" y1="7" x2="8" y2="7.01" />
      <line x1="12" y1="7" x2="12" y2="7.01" />
      <line x1="16" y1="7" x2="16" y2="7.01" />
      <line x1="8" y1="11" x2="8" y2="11.01" />
      <line x1="12" y1="11" x2="12" y2="11.01" />
      <line x1="16" y1="11" x2="16" y2="11.01" />
      <path d="M10 21v-4h4v4" />
    </>
  ),

  // KPI / прочее
  fileList: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="14" y2="17" />
    </>
  ),
  plug: (
    <>
      <path d="M9 2v6M15 2v6" />
      <path d="M7 8h10v3a5 5 0 0 1-10 0z" />
      <path d="M12 16v6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  star: <path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 17l-5.4 2.6 1-6L3.3 9.4l6-.9L12 3z" />,
  chart: (
    <>
      <line x1="4" y1="20" x2="20" y2="20" />
      <rect x="6" y="12" width="3" height="6" />
      <rect x="11" y="8" width="3" height="10" />
      <rect x="16" y="4" width="3" height="14" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  bot: (
    <>
      <rect x="5" y="8" width="14" height="10" rx="2" />
      <path d="M12 5v3M9 13h.01M15 13h.01" />
      <path d="M3 12v2M21 12v2" />
    </>
  ),

  // Этапы регистрации
  fileEdit: (
    <>
      <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L13 14l-4 1 1-4 8.5-8.5z" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <path d="M4 19a2 2 0 0 1 2-2h13" />
    </>
  ),
  clipboardCheck: (
    <>
      <rect x="8" y="3" width="8" height="4" rx="1" />
      <path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <path d="M9 14l2 2 4-4" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="M9 14l-2 7 5-3 5 3-2-7" />
    </>
  ),
  badgeCheck: (
    <>
      <path d="M12 2l2.4 2 3.1-.4 1 3 2.7 1.6-1.3 2.8 1.3 2.8-2.7 1.6-1 3-3.1-.4L12 22l-2.4-2-3.1.4-1-3L2.8 14 4.1 11.2 2.8 8.4 5.5 6.8l1-3L9.6 4z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  chevron: <path d="M9 6l6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
}

// Соответствие типов услуг иконкам.
export const SERVICE_ICON = {
  gas: 'flame', electricity: 'bolt', water: 'droplet', sewage: 'waves',
  cadastre: 'map', license: 'file', subsidy: 'gift', credit: 'bank',
  export: 'ship', program: 'building'
}

export default function Icon({ name, size = 24, className = '' }) {
  const p = PATHS[name]
  if (!p) return null
  return (
    <S size={size} className={className}>
      {p}
    </S>
  )
}
