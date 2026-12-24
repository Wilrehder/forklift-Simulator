// Sempre tenta a versão nova na internet; sem rede (ou rede muito lenta), abre a última que funcionou.
const CASA = 'empilhadeira-1';
const BASE = ['./', './dupla.js', './leitor.js', './controle.html', './manifest.webmanifest', './icone-192.png', './icone-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CASA).then(c => Promise.allSettled(BASE.map(u => c.add(new Request(u, { cache: 'reload' })))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('empilhadeira-') && n !== CASA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  // letras do Google: guardadas depois da primeira vez
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(q).then(r => r || fetch(q).then(n => { const c = n.clone(); e.waitUntil(caches.open(CASA).then(k => k.put(q, c))); return n; })));
    return;
  }
  if (u.origin !== location.origin) return; // ranking e controle pelo celular vão direto
  const chave = q.mode === 'navigate' ? u.origin + u.pathname : q;
  const rede = fetch(q.mode === 'navigate' ? new Request(q.url, { cache: 'no-cache' }) : q).then(n => { if (n.ok) { const c = n.clone(); e.waitUntil(caches.open(CASA).then(k => k.put(chave, c))); } return n; });
  e.respondWith(caches.match(chave).then(g => g ? Promise.race([rede, new Promise(r => setTimeout(() => r(g), 5000))]).catch(() => g) : rede));
});
