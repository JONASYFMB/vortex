// Benachrichtigungen aufs Handy über ntfy.sh. Es geht nie ein Name oder eine E-Mail mit, nur "es gibt etwas Neues".
// Die geheimen Kanalnamen stehen in settings/push (m = Mitgliedsanfragen, p = Bestellungen). Ohne Eintrag wird nichts gesendet.
window.vxGlocke=async(art,text)=>{try{const db=await window.claude.use('db'),d=await db.doc('settings/push').get(),k=d.exists&&d.data()[art];if(!k)return false;
 const r=await fetch('https://ntfy.sh/',{method:'POST',keepalive:true,referrerPolicy:'no-referrer',body:JSON.stringify({topic:k,title:'VORTEX',message:text,priority:4,click:new URL('ersteller.html',location.href.split(/[?#]/)[0]).href})});return r.ok}catch{return false}};
// Bedienung im Ersteller: st = 9 Gründer, 3 Manager, 2 Chef
window.vxGlockeAn=(db,st,run,sure,say)=>{const $=i=>document.getElementById(i),and=/Android/i.test(navigator.userAgent);let k=null;
 const ART={m:['Mitgliedsanfragen','VORTEX Anfragen'],...(st>=3?{p:['Bestellungen im Shop','VORTEX Shop']}:{})};
 const neu=(t,f,go)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;if(go)b.className='go';return b};
 const zeig=()=>{const an=!!k;$('g-1').hidden=an||st<9;$('g-w').hidden=an||st===9;$('g-2').hidden=!an;$('g-aus').hidden=!an||st<9;if(!an)return;
  $('g-l').replaceChildren(...Object.entries(ART).map(([a,[t,n]])=>{const d=document.createElement('div'),h=document.createElement('p'),b=document.createElement('div');d.style.marginTop='18px';h.style.fontWeight='600';h.textContent=t;b.className='b';b.style.marginTop='8px';
   if(and)b.append(neu('Einschalten',()=>{location.href='ntfy://ntfy.sh/'+k[a]+'?display='+encodeURIComponent(n)},true));
   b.append(neu('Kanal kopieren',async()=>{try{await navigator.clipboard.writeText(k[a]);say('Kanal kopiert. Tippe in der App ntfy auf Plus und füge ihn ein.')}catch{say('Kopieren ging nicht. Dein Kanal: '+k[a])}},!and));
   b.append(neu('Test schicken',async e=>{const x=e.currentTarget;x.disabled=true;say(await vxGlocke(a,'Test: '+t)?'Test ist unterwegs. Alle, die das eingeschaltet haben, bekommen ihn.':'Der Test ging nicht raus. Versuch es später noch einmal.');setTimeout(()=>x.disabled=false,5000)}));
   d.append(h,b);return d}))};
 db.doc('settings/push').onSnapshot(d=>{k=d.exists?d.data():null;zeig()},()=>{});
 const z=()=>'vortex-'+[...crypto.getRandomValues(new Uint8Array(15))].map(x=>x.toString(16).padStart(2,'0')).join('');
 $('g-start').onclick=()=>run(()=>db.doc('settings/push').set({m:z(),p:z()}),'Aktiviert. Mach jetzt mit Schritt 1 weiter.');
 $('g-aus').replaceChildren(sure('Für alle ausschalten',()=>run(()=>db.doc('settings/push').delete(),'Ausgeschaltet. Es wird nichts mehr geschickt.')));
 $('g-an').hidden=false;$('g-an').onclick=()=>{$('g-box').hidden=!$('g-box').hidden};$('g-zu').onclick=()=>{$('g-box').hidden=true}};
