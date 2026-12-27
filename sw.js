// Zeigt Benachrichtigungen an, auch wenn die Seite zu ist
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let t='';try{t=String(e.data.json().text||'').slice(0,100)}catch{}t=t||'Es gibt etwas Neues.';
 e.waitUntil(self.registration.showNotification('VORTEX',{body:t,icon:'img/icon-192.png',tag:t,renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL('ersteller.html',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(u));return c?c.focus():self.clients.openWindow(u)}))});
