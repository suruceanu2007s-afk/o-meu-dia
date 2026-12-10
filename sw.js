// Guarda o ecrã da app no telemóvel: abre logo, mesmo com pouca rede.
// Os pedidos à folha (POST para o Google) nunca passam por aqui.
var VERSAO = 'o-meu-dia-5a2ef48fc1';
var FICHEIROS = ["./", "manifest.webmanifest", "baskerville.woff", "icone-192.png", "icone-512.png", "icone-maskable-512.png", "apple-touch-icon.png", "favicon-32.png", "mapa_frente.webp", "mapa_costas.webp"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(FICHEIROS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var chave = req.mode === 'navigate' ? new Request('./') : req;
  // mostra já o que está guardado e vai buscar a versão nova para a próxima vez
  e.respondWith(caches.open(VERSAO).then(function (c) {
    return c.match(chave, { ignoreSearch: true }).then(function (guardado) {
      var rede = fetch(req.mode === 'navigate' ? './' : req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (resp) {
        if (resp && resp.ok && resp.type === 'basic') c.put(chave, resp.clone());
        return resp;
      });
      if (guardado) { e.waitUntil(rede.catch(function () {})); return guardado; }
      return rede;
    });
  }));
});
