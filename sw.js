// Zeigt Benachrichtigungen an, auch wenn die Seite zu ist. Fremde Texte und Links werden nie übernommen.
const OK=['Neue Mitgliedsanfrage','Neue Bestellung im Shop','Neuer Widerruf im Shop','Test: Mitgliedsanfragen','Test: Bestellungen im Shop'];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 const m=d.message?.message,t=d.event==='subscription_expiring'?'Öffne einmal den Ersteller, damit die Benachrichtigungen an bleiben.':OK.includes(m)?m:'Es gibt etwas Neues.';
 e.waitUntil(self.registration.showNotification('VORTEX',{body:t,icon:'img/icon-192.png',tag:t,renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL('ersteller.html',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(u));return c?c.focus():self.clients.openWindow(u)}))});
