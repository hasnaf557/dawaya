const CACHE = 'dawaya-v3';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
const PUSHLOG = 'dawaya-push-log';
async function logPush(obj){
  try{
    const c = await caches.open(PUSHLOG);
    await c.put('/push-last', new Response(JSON.stringify(obj), {headers:{'Content-Type':'application/json'}}));
  }catch(err){}
}
self.addEventListener('push', e => {
  let data = {title: 'دوايا', body: 'تذكير دوا'};
  try { if (e.data) data = e.data.json(); } catch (err) { if (e.data) data.body = e.data.text(); }
  e.waitUntil(logPush({at: Date.now(), title: data.title || 'دوايا', body: data.body || '', tag: data.tag || ''}));
  e.waitUntil(self.registration.showNotification(data.title || 'دوايا', {
    body: data.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    vibrate: data.urgent ? [500, 200, 500, 200, 500] : [200],
    tag: data.tag || 'dawaya',
    renotify: true,
    data: {url: './'}
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for (const c of list) { if (c.url.includes(location.origin) && 'focus' in c) return c.focus(); }
    if (clients.openWindow) return clients.openWindow('./');
  }));
});
