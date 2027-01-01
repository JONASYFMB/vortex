// Benachrichtigungen in den Browser, ohne App und ohne fremden Dienst: Ein kleines Skript im Google-Konto des Gründers
// (push-script.txt) verschickt sie. Seine Adresse steht in settings/push. Ohne Eintrag wird nichts gesendet.
{const GUT=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/;
// Von Club und Shop: nur "es gibt etwas Neues", nie ein Name oder eine E-Mail
window.vxGlocke=async art=>{try{const db=await window.claude.use('db'),d=await db.doc('settings/push').get(),u=d.exists&&d.data().url;if(!GUT.test(u))return;await fetch(u,{method:'POST',mode:'no-cors',keepalive:true,referrerPolicy:'no-referrer',body:JSON.stringify({t:'neu',a:art})})}catch{}};
// Bedienung im Ersteller: st = 9 Gründer, 3 Manager, 2 Chef. Jedes Gerät meldet sich selbst an.
window.vxGlockeAn=(db,st,run,sure,say)=>{const $=i=>document.getElementById(i),MERK='vortex-glocke';
 const ART={m:'Mitgliedsanfragen',...(st>=3?{p:'Bestellungen im Shop'}:{})},geht='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
 let url='',an={},busy=false,team='',code='';try{an=JSON.parse(localStorage.getItem(MERK))||{}}catch{}
 class Fehler extends Error{}
 const frag=async(d,u=url)=>{let r;try{r=await fetch(u,{method:'POST',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000),body:JSON.stringify(d)}).then(x=>x.json())}catch{throw new Fehler('Das Google-Skript antwortet nicht. Prüfe, ob bei der Bereitstellung „Jeder“ Zugriff hat, und dein Internet.')}
  if(!r.ok)throw new Fehler('Das Google-Skript meldet: '+(r.f||'Fehler'));return r};
 const token=()=>vxLogin.token(),wahl=()=>Object.keys(ART).filter(a=>an[a]&&url);
 const roh=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),b64=x=>btoa(String.fromCharCode(...new Uint8Array(x)));
 const daten=s=>{const j=s.toJSON();return{endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}};
 // Gerät mit genau den gewählten Arten an- oder abmelden
 const melden=async()=>{const w=wahl();let r,s;try{await navigator.serviceWorker.register('sw.js');try{await(await caches.open('vortex')).put('seite',new Response((location.pathname.match(/(manager|chef)\.html$/)||['ersteller.html'])[0]))}catch{}r=await navigator.serviceWorker.ready;s=await r.pushManager.getSubscription()}catch(e){throw new Fehler('Der Browser konnte die Benachrichtigung nicht vorbereiten ('+e.name+').')}
  if(!w.length){if(s){if(url)await frag({t:'geraet',token:await token(),sub:daten(s),arten:[]}).catch(()=>{});await s.unsubscribe()}return null}
  const k=roh((await frag({t:'key'})).k);if(s&&(!s.options?.applicationServerKey||b64(s.options.applicationServerKey)!==b64(k))){await s.unsubscribe();s=null}
  if(!s)try{s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k})}catch(e){throw new Fehler('Der Browser erlaubt keine Push-Nachrichten ('+e.name+'). Nimm Chrome und kein privates Fenster. Im Browser Brave musst du „Google-Dienste für Push-Nachrichten“ einschalten.')}
  await frag({t:'geraet',token:await token(),sub:daten(s),arten:w});return s};
 const merken=()=>{try{localStorage.setItem(MERK,JSON.stringify(an))}catch{}};
 const tun=async f=>{if(busy)return;busy=true;zeig();try{await f()}catch(e){say(e instanceof Fehler?e.message:e?.code==='permission-denied'?'Speichern geht nicht. Veröffentliche zuerst die neuen Regeln in Firebase.':'Das hat nicht geklappt ('+(e?.name||'Fehler')+'). Versuch es noch einmal.')}finally{busy=false;zeig()}};
 const um=a=>tun(async()=>{const alt={...an},ein=!wahl().includes(a);if(ein){const p=await Notification.requestPermission();if(p!=='granted')return say(p==='denied'?'Benachrichtigungen sind für diese Seite gesperrt. Tippe oben neben der Adresse auf das Symbol, dann auf Berechtigungen, und erlaube sie.':'Tippe bei der Frage auf „Zulassen“, sonst geht es nicht.')}
  say('Einen Moment …');an[a]=ein;try{await melden()}catch(e){an=alt;throw e}merken();say(ART[a]+(ein?': eingeschaltet. Tippe jetzt auf „Test schicken“.':': ausgeschaltet.'))});
 const test=a=>tun(async()=>{say('Einen Moment …');const s=await melden(),n=(await frag({t:'test',token:await token(),a,endpoint:s.toJSON().endpoint})).n;if(n?.[0]>=200&&n[0]<300)say('Test ist unterwegs zu diesem Gerät.');else throw new Fehler('Der Test kam nicht durch (Code '+(n?.[0]??'keiner')+'). Schalte einmal aus und wieder ein.')});
 const knopf=(t,f,go)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;b.disabled=busy;if(go)b.className='go';return b};
 const zeig=()=>{const w=wahl();$('g-s').hidden=!!url||st<9;$('g-w').hidden=!!url||st===9;$('g-n').hidden=geht||!url;$('g-l').hidden=!url||!geht;$('g-aus').hidden=$('g-neu').hidden=!url||st<9;$('g-ok').disabled=$('g-ok2').disabled=busy;
  $('g-l').replaceChildren(...Object.entries(ART).map(([a,t])=>{const d=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),b=document.createElement('div'),e=w.includes(a);d.style.marginTop='24px';h.textContent=t;p.textContent=e?'Auf diesem Gerät eingeschaltet.':'Auf diesem Gerät ausgeschaltet.';b.className='b';b.style.marginTop='10px';
   b.append(knopf(e?'Ausschalten':'Einschalten',()=>um(a),!e));if(e)b.append(knopf('Test schicken',()=>test(a)));d.append(h,p,b);return d}))};
 $('g-n').textContent=/iPhone|iPad/.test(navigator.userAgent)?'Am iPhone geht das so: Tippe in Safari auf Teilen und dann auf „Zum Home-Bildschirm“. Öffne die Seite danach über das neue Symbol und komm hierher zurück.':'Dieser Browser kann das nicht. Öffne die Seite in Chrome.';
 if(st===9){fetch('push-script.txt',{cache:'no-store'}).then(x=>x.ok?x.text():'').then(t=>{code=t;$('g-c').disabled=$('g-c2').disabled=!t}).catch(()=>{});
  $('g-c').onclick=$('g-c2').onclick=async()=>{try{await navigator.clipboard.writeText(code);say('Code kopiert. Mach jetzt mit Schritt 2 weiter.')}catch{say('Kopieren wurde blockiert. Versuch es noch einmal.')}};
  $('g-o2').onclick=()=>window.open('https://script.google.com/home','_blank','noopener');
  $('g-o').onclick=()=>window.open('https://script.google.com/home/projects/create','_blank','noopener');
  $('g-f').onsubmit=e=>{e.preventDefault();const u=$('g-u').value.trim();if(!GUT.test(u))return say('Das ist nicht die richtige Adresse. Sie beginnt mit https://script.google.com/macros/s/ und endet mit /exec.');tun(async()=>{say('Ich prüfe das Skript …');await frag({t:'key'},u);await db.doc('settings/push').set({url:u});$('g-u').value='';say('Verbunden. Jetzt kannst du die Benachrichtigungen einschalten.')})};
  // Neue Adresse nur übernehmen, wenn dort wirklich der neue Code läuft (der alte nimmt die erfundene Art an)
  $('g-f2').onsubmit=e=>{e.preventDefault();const u=$('g-u2').value.trim();if(!GUT.test(u))return say('Das ist nicht die richtige Adresse. Sie beginnt mit https://script.google.com/macros/s/ und endet mit /exec.');tun(async()=>{say('Ich prüfe das Skript …');await frag({t:'key'},u);let alt=true;try{await frag({t:'neu',a:'constructor'},u)}catch{alt=false}if(alt)throw new Fehler('Unter dieser Adresse läuft noch der alte Code.');await db.doc('settings/push').set({url:u});$('g-u2').value='';say('Verbunden. Schalte deine Benachrichtigungen einmal aus und wieder ein.')})};
  $('g-aus').replaceChildren(sure('Für alle ausschalten',()=>run(()=>db.doc('settings/push').delete(),'Ausgeschaltet. Es wird nichts mehr geschickt.'),'Wirklich ausschalten?'));
  // Wer Sterne verliert, bekommt keine Meldungen mehr
  let liste=null,geraete=null;const abgleich=async()=>{if(!liste||!geraete||!url)return;const alle={...liste,...geraete},t=url+JSON.stringify(alle);if(t===team)return;team=t;try{await frag({t:'team',token:await token(),team:alle})}catch{team=''}};
  db.collection('team').onSnapshot(s=>{if(s.metadata?.fromCache)return;liste=Object.fromEntries(s.docs.map(d=>[d.id,d.data().r]));abgleich()},()=>{});
  db.collection('zugang').onSnapshot(s=>{if(s.metadata?.fromCache)return;geraete=Object.fromEntries(s.docs.filter(d=>d.data().ok===true).map(d=>[d.id,d.data().r]));abgleich()},()=>{geraete={};abgleich()});window.vxTeamAbgleich=abgleich}
 // Bei jedem Öffnen kurz erneuern, falls der Browser seine Adresse geändert hat
 db.doc('settings/push').onSnapshot(d=>{const u=d.exists?d.data().url:'';url=GUT.test(u)?u:'';if(geht&&!busy&&url&&Object.values(an).some(Boolean)){if(Notification.permission==='granted')melden().catch(()=>{});else{an={};merken()}}window.vxTeamAbgleich?.();zeig()},()=>{});zeig()}}
