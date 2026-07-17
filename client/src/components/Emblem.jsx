import emblemUrl from '../assets/emblem_uz.svg'

// Официальный государственный герб Республики Узбекистан (цветной SVG).
// mono=true — белый силуэт (для водяных знаков на тёмном фоне).
export default function Emblem({ size = 40, className = '', mono = false, style }) {
  return (
    <img
      src={emblemUrl}
      width={size}
      height={size}
      alt="O‘zbekiston Respublikasi Davlat gerbi"
      className={className}
      style={{
        objectFit: 'contain',
        ...(mono ? { filter: 'brightness(0) invert(1)' } : null),
        ...style
      }}
      draggable={false}
    />
  )
}
