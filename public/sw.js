// Keep Chirpy's original URL: browsers check it even when the old worker serves cached HTML.
// The new blog never registers a worker. No fetch handler or origin-wide cache clearing.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window' });
    const home = new URL(self.registration.scope);
    await self.registration.unregister();

    // Refresh only controlled home pages, not posts being read or sibling Pages projects.
    await Promise.allSettled(windows.filter((client) => {
      const url = new URL(client.url);
      return url.origin === home.origin &&
        (url.pathname === home.pathname || url.pathname === `${home.pathname}index.html`);
    }).map((client) => client.navigate(client.url)));
  })());
});
