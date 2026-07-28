// public/sw-reminder.js
// Extensao do service worker: lembrete diario em segundo plano.
// Importado pelo service worker gerado (vite-plugin-pwa / workbox).

const REMINDER_TAG = 'pd-daily-reminder'
const CACHE_NAME = 'pd-reminder-state'
const STATE_URL = '/__pd_last_reminder'

async function getLastNotified() {
  try {
    const cache = await caches.open(CACHE_NAME)
    const res = await cache.match(STATE_URL)
    if (!res) return null
    return await res.text()
  } catch { return null }
}

async function setLastNotified(dateStr) {
  try {
    const cache = await caches.open(CACHE_NAME)
    await cache.put(STATE_URL, new Response(dateStr))
  } catch {}
}

async function maybeNotify() {
  const now = new Date()
  if (now.getHours() < 6) return // so a partir das 6h da manha
  const today = now.toISOString().split('T')[0]
  const last = await getLastNotified()
  if (last === today) return // ja lembrou hoje

  await setLastNotified(today)
  await self.registration.showNotification('Hora da Palavra 🕊️', {
    body: 'Sua leitura de hoje está esperando. Que a Palavra te governe hoje.',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: 'pd-daily',
  })
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === REMINDER_TAG) {
    event.waitUntil(maybeNotify())
  }
})

// Tocar na notificacao abre o app
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) return c.focus()
      }
      return clients.openWindow('/')
    })
  )
})
