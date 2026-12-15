// Retires the service worker of the first version of this app (a Workbox PWA until March 2026).
// Browsers that visited it may still run that worker, which serves the old app from its cache.
// They check this URL for updates; this replacement deletes the old caches, unregisters itself
// and reloads open pages, so they load the current app from the server. Saved pans in
// localStorage are kept. The current app never registers a service worker.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
      await self.registration.unregister()
      const clients = await self.clients.matchAll({ type: 'window' })
      await Promise.all(clients.map((client) => client.navigate(client.url)))
    })(),
  )
})
