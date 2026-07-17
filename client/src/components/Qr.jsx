import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

// Рендерит настоящий QR-код из строки в <img> (PNG data URL).
export default function Qr({ value, size = 140 }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    let alive = true
    QRCode.toDataURL(String(value || ''), { width: size, margin: 1 })
      .then((url) => { if (alive) setSrc(url) })
      .catch(() => {})
    return () => { alive = false }
  }, [value, size])

  if (!src) return <div style={{ width: size, height: size }} className="bg-brand-50 rounded-lg animate-pulse" />
  return <img src={src} width={size} height={size} alt="QR" className="rounded-lg" />
}
