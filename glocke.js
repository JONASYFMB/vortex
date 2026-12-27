// Benachrichtigungen über den Dienst ntfy.sh, direkt in den Browser und ohne App. Es geht nie ein Name oder eine E-Mail mit, nur "es gibt etwas Neues".
// Die geheimen Kanalnamen stehen in settings/push (m = Mitgliedsanfragen, p = Bestellungen). Ohne Eintrag wird nichts gesendet.
window.vxGlocke=async(art,text)=>{try{const db=await window.claude.use('db'),d=await db.doc('settings/push').get(),k=d.exists&&d.data()[art];if(!k)return false;
 const r=await fetch('https://ntfy.sh/',{method:'POST',keepalive:true,referrerPolicy:'no-referrer',body:JSON.stringify({topic:k,title:'VORTEX',message:text,priority:4,click:new URL('ersteller.html',location.href.split(/[?#]/)[0]).href})});return r.ok}catch{return false}};
// Bedienung im Ersteller: st = 9 Gründer, 3 Manager, 2 Chef. Jedes Gerät meldet sich selbst an.
window.vxGlockeAn=async(db,st,run,sure,say)=>{const $=i=>document.getElementById(i),MERK='vortex-glocke',SRV='https://ntfy.sh/v1/webpush';
 // Öffentlicher Schlüssel von ntfy.sh, steht in https://ntfy.sh/config.js
 const VAPID='BEMjM0sNxh41x0a6Lz3YaqkJ7AUhZefxsOQgw-at69i0fM1CybVBcj7-QQXf4N_tPCgFnOXdRbQ5jrSrr9Yg9Lc';
 const ART={m:'Mitgliedsanfragen',...(st>=3?{p:'Bestellungen im Shop'}:{})},geht='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
 let k=null,an={},busy=false;try{an=JSON.parse(localStorage.getItem(MERK))||{}}catch{}
 const wahl=()=>Object.keys(ART).filter(a=>an[a]&&k?.[a]);
 const roh=()=>Uint8Array.from(atob(VAPID.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const b64=x=>btoa(String.fromCharCode(...new Uint8Array(x)));
 // Gerät mit genau den gewählten Kanälen an- oder abmelden
 const melden=async()=>{const w=wahl(),reg=await navigator.serviceWorker.register('sw.js'),r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();
  if(s&&s.options?.applicationServerKey&&b64(s.options.applicationServerKey)!==b64(roh())){await s.unsubscribe();s=null}
  if(!w.length){if(s){const j=s.toJSON();await fetch(SRV,{method:'DELETE',referrerPolicy:'no-referrer',body:JSON.stringify({endpoint:j.endpoint,auth:j.keys.auth,p256dh:j.keys.p256dh})}).catch(()=>{});await s.unsubscribe()}return}
  if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:roh()});const j=s.toJSON();
  const x=await fetch(SRV,{method:'POST',referrerPolicy:'no-referrer',body:JSON.stringify({endpoint:j.endpoint,auth:j.keys.auth,p256dh:j.keys.p256dh,topics:w.map(a=>k[a])})});if(!x.ok)throw Error('ntfy '+x.status)};
 const merken=()=>{try{localStorage.setItem(MERK,JSON.stringify(an))}catch{}};
 const z=()=>'vortex-'+[...crypto.getRandomValues(new Uint8Array(15))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const um=async a=>{if(busy)return;busy=true;const alt={...an},ein=!wahl().includes(a);zeig();
  try{if(ein){say('Einen Moment …');const p=await Notification.requestPermission();if(p!=='granted'){say(p==='denied'?'Benachrichtigungen sind für diese Seite gesperrt. Erlaube sie in den Einstellungen des Browsers.':'Tippe bei der Frage auf „Zulassen“, sonst geht es nicht.');return}
    // Beim ersten Mal legt der Gründer die geheimen Kanäle an
    if(!k){k={m:z(),p:z()};try{await db.doc('settings/push').set(k)}catch(e){k=null;throw e}}}
   an[a]=ein;await melden();merken();say(ein?ART[a]+': eingeschaltet. Tippe auf „Test schicken“.':ART[a]+': ausgeschaltet.')}
  catch{an=alt;say('Das hat nicht geklappt. Prüfe dein Internet und versuch es noch einmal.')}finally{busy=false;zeig()}};
 const knopf=(t,f,go)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;b.disabled=busy;if(go)b.className='go';return b};
 const zeig=()=>{const w=wahl(),wart=!k&&st<9;$('g-w').hidden=!wart||!geht;$('g-n').hidden=geht;$('g-l').hidden=wart||!geht;$('g-aus').hidden=!k||st<9;
  $('g-l').replaceChildren(...Object.entries(ART).map(([a,t])=>{const d=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),b=document.createElement('div'),e=w.includes(a);d.style.marginTop='24px';h.textContent=t;p.textContent=e?'Auf diesem Gerät eingeschaltet.':'Auf diesem Gerät ausgeschaltet.';b.className='b';b.style.marginTop='10px';
   b.append(knopf(e?'Ausschalten':'Einschalten',()=>um(a),!e));if(e)b.append(knopf('Test schicken',async()=>say(await vxGlocke(a,'Test: '+t)?'Test ist unterwegs. Er kommt bei allen an, die das eingeschaltet haben.':'Der Test ging nicht raus. Versuch es später noch einmal.')));d.append(h,p,b);return d}))};
 $('g-n').textContent=/iPhone|iPad/.test(navigator.userAgent)?'Am iPhone geht das so: Tippe in Safari auf Teilen und dann auf „Zum Home-Bildschirm“. Öffne den Ersteller danach über das neue Symbol und komm hierher zurück.':'Dieser Browser kann das nicht. Öffne die Seite in Chrome.';
 $('g-aus').replaceChildren(sure('Für alle ausschalten',()=>run(()=>db.doc('settings/push').delete(),'Ausgeschaltet. Es wird nichts mehr geschickt.')));
 // Bei jedem Öffnen erneuern: ntfy vergisst Geräte nach 60 Tagen, und nach neuen Kanälen passt alles wieder
 db.doc('settings/push').onSnapshot(d=>{k=d.exists?d.data():null;if(geht&&!busy&&Object.values(an).some(Boolean)){if(Notification.permission==='granted')melden().catch(()=>{});else{an={};merken()}}zeig()},()=>{});zeig()};
