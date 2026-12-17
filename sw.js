const prefix='buedaedgy-'+self.registration.scope+'-';
const cacheName=prefix+'14';
const assets=['./','./index.html','./os.css?v=20261217-06','./community.js?v=11','./controller.webp','./fonts/space-grotesk-latin-wght-normal.woff2','./app.webmanifest','./icon-192.png','./icon-512.png','./favicon.ico','./apple-touch-icon.png','./maskable.png'].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 const address=new URL(request.url);
 address.hash='';
 if(request.method!=='GET'||!assets.includes(address.href))return;
 event.respondWith(fetch(request).catch(async()=> (await caches.open(cacheName)).match(address.href)));
});
