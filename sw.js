// NoodleGames service worker: daily reminder notifications only
// (NOTIFICATIONS_DESIGN.md). Deliberately no fetch handler and no caching,
// so it can never serve a stale copy of the site.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { /* plain text or empty */ }
  const title = data.title || 'NoodleGames'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "Today's puzzles are ready.",
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: data.tag || 'daily-reminder',
      data: { url: data.url || '/' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          client.navigate?.(url)
          return client.focus()
        }
      }
      return self.clients.openWindow(url)
    }),
  )
})
