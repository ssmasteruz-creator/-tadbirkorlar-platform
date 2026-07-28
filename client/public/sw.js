// Простой service worker: кэширует оболочку приложения для офлайн-доступа.
// API-запросы (/api/*) всегда идут в сеть.
const CACHE = 'komakchi-v1'
const ASSETS = ['/', '/emblem.svg', '/manifest.webmanifest']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.pathname.startsWith('/api/')) return // API — только сеть

  // Навигация: сеть, при офлайне — кэш оболочки.
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).catch(() => caches.match('/')))
    return
  }
  // Прочие ресурсы: сначала кэш, потом сеть (и кладём в кэш).
  e.respondWith(
    caches.match(request).then((hit) =>
      hit || fetch(request).then((resp) => {
        const copy = resp.clone()
        caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => {})
        return resp
      }).catch(() => hit)
    )
  )
})
