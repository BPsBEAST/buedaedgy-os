const prefix='buedaedgy-'+self.registration.scope+'-';
const cacheName=prefix+'22';
const assets=["./modules/checkers/1.0.1/index.html","./modules/checkers/1.0.1/game.js","./modules/checkers/1.0.1/style.css","./modules/checkers/1.0.1/online.js","./modules/checkers/1.0.1/ui.js","./modules/checkers/1.0.1/motion.js","./modules/codigo-secreto/1.0.1/index.html","./modules/codigo-secreto/1.0.1/online.js","./modules/codigo-secreto/1.0.1/ui.js","./modules/codigo-secreto/1.0.1/game.js","./modules/codigo-secreto/1.0.1/motion.js","./modules/codigo-secreto/1.0.1/style.css","./modules/stop/1.0.1/index.html","./modules/stop/1.0.1/ui.js","./modules/stop/1.0.1/style.css","./modules/stop/1.0.1/game.js","./modules/stop/1.0.1/motion.js","./modules/stop/1.0.1/online.js","./modules/barricade/1.0.1/index.html","./modules/barricade/1.0.1/game.js","./modules/barricade/1.0.1/online.js","./modules/barricade/1.0.1/motion.js","./modules/barricade/1.0.1/ui.js","./modules/barricade/1.0.1/style.css","./modules/vira/1.0.1/index.html","./modules/vira/1.0.1/game.js","./modules/vira/1.0.1/online.js","./modules/vira/1.0.1/ui.js","./modules/vira/1.0.1/motion.js","./modules/vira/1.0.1/style.css","./modules/sueca/1.0.1/index.html","./modules/sueca/1.0.1/engine.js","./modules/sueca/1.0.1/game.js","./modules/sueca/1.0.1/motion.js","./modules/sueca/1.0.1/style.css","./modules/sueca/1.0.1/ui.js","./modules/sueca/1.0.1/online.js","./modules/chess/1.0.1/index.html","./modules/chess/1.0.1/bot.js","./modules/chess/1.0.1/motion.js","./modules/chess/1.0.1/engine.js","./modules/chess/1.0.1/online.js","./modules/chess/1.0.1/game.js","./modules/chess/1.0.1/style.css","./modules/chess/1.0.1/ui.js","./modules/sketch/1.0.1/index.html","./modules/sketch/1.0.1/ui.js","./modules/sketch/1.0.1/engine.js","./modules/sketch/1.0.1/game.js","./modules/sketch/1.0.1/canvas.js","./modules/sketch/1.0.1/motion.js","./modules/sketch/1.0.1/style.css","./modules/sketch/1.0.1/online.js",'./modules/cartas-contra-tugas/1.0.1/index.html','./modules/cartas-contra-tugas/1.0.1/game.js','./modules/cartas-contra-tugas/1.0.1/style.css','./modules/cartas-contra-tugas/1.0.1/ui.js','./modules/cartas-contra-tugas/1.0.1/online.js','./modules/cartas-contra-tugas/1.0.1/motion.js','./game-session.js','./modules/daily-word/1.0.0/index.html','./modules/daily-word/1.0.0/game.js','./modules/daily-word/1.0.0/style.css','./modules/daily-word/1.0.0/motion.js','./modules/impostor/1.0.0/index.html','./modules/impostor/1.0.0/game.js','./modules/impostor/1.0.0/style.css','./modules/impostor/1.0.0/motion.js','./modules/impostor/1.0.0/ui.js','./modules/impostor/1.0.0/online.js','./','./index.html','./os.css?v=20261218-02','./community.js?v=18','./controller.webp','./fonts/space-grotesk-latin-wght-normal.woff2','./app.webmanifest','./icon-192.png','./icon-512.png','./favicon.ico','./apple-touch-icon.png','./maskable.png'].map(path=>new URL(path,self.registration.scope).href);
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

self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())});
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('buedaedgy.',{
 body:'Tens novidades na central de notificações.',icon:'./icon-192.png',tag:'buedaedgy-inbox'
})));
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil((async()=>{
  const root=self.registration.scope;
  const page=(await clients.matchAll({type:'window'})).find(c=>c.url.split('#')[0]===root);
  if(page){await page.focus();page.postMessage('inbox')}
  else await clients.openWindow(root+'?inbox=1');
 })());
});
