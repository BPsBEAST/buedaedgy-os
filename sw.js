const prefix='buedaedgy-'+self.registration.scope+'-';
const cacheName=prefix+'1';
const assets=['./','./index.html','./os.css?v=20261216-05','./community.js?v=1','./controller.webp','./fonts/space-grotesk-latin-wght-normal.woff2','./app.webmanifest','./icon-192.png','./icon-512.png'].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!assets.includes(request.url))return;
 event.respondWith(fetch(request).catch(async()=> (await caches.open(cacheName)).match(request)));
});
