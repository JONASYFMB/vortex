// Zeigt Benachrichtigungen an, auch wenn die Seite zu ist
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let t='';try{t=String(e.data.json().text||'').slice(0,100)}catch{}t=t||'Es gibt etwas Neues.';
 e.waitUntil(self.registration.showNotification('VORTEX',{body:t,icon:'img/icon-192.png',tag:t,renotify:true}))});
// Öffnet die Seite, auf der die Benachrichtigungen eingeschaltet wurden (Ersteller oder Manager)
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil((async()=>{let n='ersteller.html';try{const r=await(await caches.open('vortex')).match('seite');if(r&&await r.text()==='manager.html')n='manager.html'}catch{}
  const u=new URL(n,self.registration.scope).href,l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=l.find(x=>x.url.startsWith(u));return c?c.focus():self.clients.openWindow(u)})())});
