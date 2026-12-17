/* pinax365 서비스워커 — 앱 껍데기 캐시 (서버·날씨는 늘 네트워크) */
const CACHE = 'pinax365-2.2.1';
const KEEP = ['pinax-img']; // 작품 사진은 앱이 따로 보관해요
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png', 'favicon-32.png', 'wordmark.woff2'];
/* 앱 화면 파일은 브라우저 캐시(깃허브 10분)를 건너뛰고 늘 새로 확인해요 — 배포하면 바로 바뀌게 */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin) return; // 서버(script.google.com)·날씨·폰트는 그대로 네트워크
  if (url.pathname.includes('__img/')) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
