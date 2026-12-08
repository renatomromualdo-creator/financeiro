// Meu Financeiro: guarda a tela do app para abrir rápido e sem internet.
// Os dados ficam no aparelho e no Google Drive (não passam por este cache).
const CACHE = 'meu-financeiro-v4';
const ARQS = ['./', 'index.html', 'manifest.webmanifest', 'logo.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Rede primeiro (pega atualizações); sem internet, usa a cópia guardada.
  e.respondWith(
    // cache: 'no-cache' = sempre confere no GitHub se há versão nova (não usa a cópia de 10 min do navegador)
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const c = r.clone();
      caches.open(CACHE).then(cc => cc.put(e.request, c));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
