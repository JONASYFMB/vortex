// Zeigt Benachrichtigungen an, auch wenn die Seite zu ist
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let t='',a='';try{const d=e.data.json();t=String(d.text||'').slice(0,100);a=d.a}catch{}t=t||'Es gibt etwas Neues.';
 e.waitUntil(self.registration.showNotification('VORTEX',{body:t,icon:'img/icon-192.png',tag:t,renotify:true,data:{n:a==='n'?'mitglied.html#neues':''}}))});
// Öffnet die Seite, auf der die Benachrichtigungen eingeschaltet wurden (Ersteller, Manager oder Chef)
self.addEventListener('notificationclick',e=>{e.notification.close();
 const ziel=e.notification.data?.n;
 e.waitUntil((async()=>{let n=ziel||'ersteller.html';if(!ziel)try{const r=await(await caches.open('vortex')).match('seite');const t=r?await r.text():'';if(t==='manager.html'||t==='chef.html')n=t}catch{}
  const u=new URL(n,self.registration.scope).href,l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=l.find(x=>x.url.startsWith(u.split('#')[0]));return c?c.focus():self.clients.openWindow(u)})())});
