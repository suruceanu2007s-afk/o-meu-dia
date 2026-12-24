// Guarda a app no telemóvel: abre logo e funciona sem rede.
// Os pedidos à folha (POST para o Google) nunca passam por aqui.
var VERSAO = 'o-meu-dia-4c45456400';
var FOTOS = 'o-meu-dia-fotos';      // as imagens dos exercícios ficam de uma versão para a outra
var FICHEIROS = ["./", "manifest.webmanifest", "baskerville.woff", "icone-192.png", "icone-512.png", "icone-maskable-512.png", "apple-touch-icon.png", "favicon-32.png", "boneco.bin", "exercicios.json"];
var MUSCULOS = ["mus/abdominais-baixo.webp", "mus/abdominais-cima.webp", "mus/abdominais-cinta.webp", "mus/abdominais-lados.webp", "mus/abdominais.webp", "mus/antebraco-braqr.webp", "mus/antebraco-dentro.webp", "mus/antebraco-fora.webp", "mus/antebraco.webp", "mus/biceps-braquial.webp", "mus/biceps-curta.webp", "mus/biceps-duas.webp", "mus/biceps-longa.webp", "mus/biceps.webp", "mus/costas-dorsal.webp", "mus/costas-lombar.webp", "mus/costas-meio.webp", "mus/costas-trapb.webp", "mus/costas-trapc.webp", "mus/costas.webp", "mus/gemeos-canela.webp", "mus/gemeos-gemeos.webp", "mus/gemeos-solhar.webp", "mus/gemeos.webp", "mus/gluteos-adutores.webp", "mus/gluteos-flexores.webp", "mus/gluteos-max.webp", "mus/gluteos-medio.webp", "mus/gluteos.webp", "mus/ombros-frente.webp", "mus/ombros-lado.webp", "mus/ombros-rot.webp", "mus/ombros-tras.webp", "mus/ombros.webp", "mus/peito-baixo.webp", "mus/peito-cima.webp", "mus/peito-meio.webp", "mus/peito.webp", "mus/quadriceps-reto.webp", "mus/quadriceps-vastos.webp", "mus/quadriceps.webp", "mus/saltos.webp", "mus/tras-anca.webp", "mus/tras-joelho.webp", "mus/tras.webp", "mus/triceps-lateral.webp", "mus/triceps-longa.webp", "mus/triceps.webp"];      // as imagens dos músculos guardam-se logo, para funcionarem sem rede
function eFoto(u) { return /\/(ex\/[^\/]+\.jpg|mus\/[^\/]+\.webp)$/.test(new URL(u).pathname); }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(FICHEIROS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })
    .then(function () { return self.skipWaiting(); }));
  e.waitUntil(caches.open(FOTOS).then(function (c) {
    return Promise.all(MUSCULOS.map(function (f) { var u = new URL(f, self.location.href).href; return c.match(u).then(function (x) { return x || fetch(u, { cache: 'reload' }).then(function (r) { return r.ok && c.put(u, r); }); }).catch(function () {}); }));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO && k !== FOTOS && k.indexOf('o-meu-dia') === 0; }).map(function (k) {
      return caches.open(k).then(function (velha) {      // as imagens que já tinhas passam para o sítio delas
        return caches.open(FOTOS).then(function (f) { return velha.keys().then(function (rs) { return Promise.all(rs.filter(function (r) { return eFoto(r.url); }).map(function (r) { return velha.match(r).then(function (x) { return x && f.put(r.url.split('?')[0], x); }); })); }); });
      }).catch(function () {}).then(function () { return caches.delete(k); });
    }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== self.location.origin || u.pathname.indexOf('/antiga/') >= 0) return;
  var foto = eFoto(req.url), chave = req.mode === 'navigate' ? new Request('./') : foto ? u.origin + u.pathname : req;
  // mostra já o que está guardado e vai buscar a versão nova para a próxima vez
  e.respondWith(caches.open(foto ? FOTOS : VERSAO).then(function (c) {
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
