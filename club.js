// Club-Seite: Anfrage, Stand der Anfrage, Vorschau der Karte
{
const $=i=>document.getElementById(i);
// Vorschau der echten Karte, erst zeichnen, wenn kurz nicht getippt wurde
let warte=0,letzter=null;const vorschau=()=>{const n=$('nick').value.trim()||'Dein Name';if(n===letzter)return;clearTimeout(warte);warte=setTimeout(()=>{letzter=n;vxKarte.zeigen($('card'),{name:n,r:1}).catch(()=>{letzter=null})},letzter===null?0:500)};
const VERSION='2026-12-27',show=vorschau;
const miss=(i,n)=>{const e=$(i),bad=!e.value.trim()||!e.validity.valid;if(bad){$('smsg').textContent=e.value.trim()?n+' ist nicht richtig ausgefüllt.':'Bitte fülle noch aus: '+n+'.';e.focus()}return bad};
for(const e of['input','change'])$('ausweis').addEventListener(e,show);show();
const halt=(t,i)=>{$('smsg').textContent=t;$(i).focus();return false};
const okay=()=>{if(miss('nick','Vor- und Nachname'))return false;if(!document.querySelector('[name=mem]:checked'))return halt('Bitte wähle noch aus, ob du Mitglied beim SK Rapid bist.','mem-ja');
 if(miss('mail','Deine E-Mail'))return false;if(!/^[^ @/]+@[^ @/]+[.][^ @/]+$/.test($('mail').value.trim()))return halt('Deine E-Mail ist nicht vollständig. Sie sieht zum Beispiel so aus: name@gmail.com','mail');
 return ($('ds').checked||halt('Setz bitte den Haken. Ohne deine Zustimmung dürfen wir nichts speichern.','ds'))};
// Stand der Anfrage: der zufällige Schlüssel bleibt auf dem Gerät des Fans, nur damit sieht er seine Antwort
const KEY='vortex-anfrage',RK=['','Chef','Manager'];let req=null,stop=null,offen=null;
try{req=JSON.parse(localStorage.getItem(KEY))}catch{}
const keep=q=>{req=q;try{q?localStorage.setItem(KEY,JSON.stringify(q)):localStorage.removeItem(KEY)}catch{}};
const lvl=d=>RK[Math.max(1,Math.min(3,d.r||1))-1];
const view=(t,p,again)=>{$('fcol').hidden=true;$('st').hidden=false;$('st-t').textContent=t;$('st-p').textContent=p;$('again').hidden=!again;$('st-k').hidden=true;$('echt').hidden=true;$('card').hidden=false;$('weg').hidden=!!again;$('noch').hidden=!!again;$('weg-t').textContent=req?.weg?'Deine Löschung ist angefragt. Der Gründer löscht deine Daten so schnell wie möglich, spätestens in einem Monat.':'';if(req?.weg)$('weg').hidden=true};
const paint=d=>{$('nick').value=req.name;const c=document.querySelector('[name=mem][value='+(['ja','nein'].includes(req.rapid)?req.rapid:'ka')+']');c.checked=true;show();
 if(!d)return view('Anfrage gestellt',req.mail?'Deine Anfrage ist beim Gründer. Er meldet sich per E-Mail bei dir.':'Deine Anfrage ist beim Gründer. Sobald er entschieden hat, steht die Antwort hier. Öffne die Seite dafür wieder auf diesem Gerät.');
 if(d.s==='ja'){view('Du bist dabei!','Der Gründer hat deine Anfrage angenommen. Willkommen bei VORTEX, '+req.name+'!'+(lvl(d)?' Dein Rang: '+lvl(d)+'.':'')+(d.r>=2?' Du darfst jetzt '+(d.r>=3?'Mitglieder annehmen und den Shop bearbeiten':'neue Mitglieder annehmen')+'. Öffne dafür unten auf der Seite „Ersteller“ und melde dich mit der E-Mail an, mit der du Mitglied geworden bist.':''));$('st-k').hidden=false;vxKarte.zeigen($('echt'),{name:d.name||req.name,nr:d.nr,since:d.since,r:d.r}).then(()=>{$('echt').hidden=false;$('card').hidden=true}).catch(()=>{});$('st-k').href='karte.html#'+req.id;return}
 if(d.s==='nein')return view('Anfrage abgelehnt','Der Gründer hat deine Anfrage leider nicht angenommen.',true);
 if(d.s==='alt')return view('Neuer Karten-Link','Der Gründer hat deinen Karten-Link aus Sicherheitsgründen erneuert. Frag ihn nach dem neuen Link.',true);
 try{localStorage.removeItem(KEY)}catch{}
 view('Mitgliedschaft beendet','Du bist kein VORTEX-Mitglied mehr. Deine Daten sind gelöscht.',true)};
const watch=async()=>{if(stop)stop();stop=null;if(!req)return;paint(null);if(req.mail)return;const db=await window.claude?.use?.('db');if(db&&req)stop=db.doc('status/'+req.id).onSnapshot(s=>{if(req)paint(s.exists?s.data():null)},()=>{})};
$('again').onclick=()=>{if(stop)stop();stop=null;keep(null);$('st').hidden=true;$('fcol').hidden=false;$('smsg').textContent='';show()};
$('send').addEventListener('click',async()=>{if(req||$('send').disabled||!okay())return;$('send').disabled=true;$('smsg').textContent='Wird gesendet …';
 const v=i=>$(i).value.trim(),wer=v('nick')+'|'+v('mail');if(offen?.wer!==wer)offen=null;const id=offen?.id||crypto.randomUUID(),rapid=document.querySelector('[name=mem]:checked').value;
 // ds hält fest, welchem Stand der Datenschutzerklärung zugestimmt wurde (Nachweis nach Art. 7 DSGVO)
 // alter 'u18' heißt: hat bestätigt, mindestens 14 zu sein (der Wert ist in den Firebase-Regeln fest)
 const d={name:v('nick'),mail:v('mail'),rapid,alter:'u18',ds:VERSION,status:'neu',sent:vxHeute()};
 // Verstecktes Feld gegen Bots. Füllt es der Browser von selbst aus, reicht ein zweiter Tipp.
 if($('web').value){$('web').value='';$('send').disabled=false;return $('smsg').textContent='Fast geschafft: Tippe bitte noch einmal auf „Anfrage stellen“.'}
 let f=null;try{const db=await window.claude.use('db');if(!db)throw{code:'laden'};await Promise.race([db.doc('people/'+id).set(d),new Promise((_,n)=>setTimeout(()=>n({code:'zeit'}),20000))])}catch(e){f=e?.code||e?.name||'unbekannt'}
 // Kam der erste Versuch doch noch an, lehnt die Datenbank den zweiten mit demselben Schlüssel ab
 if(f==='permission-denied'&&offen?.zeit)f=null;
 $('send').disabled=false;if(f){offen={id,wer,zeit:f==='zeit'||!!offen?.zeit};return $('smsg').textContent=(f==='permission-denied'?'Die Datenbank hat die Anfrage abgelehnt. Prüfe Name und E-Mail. Klappt es dann noch nicht, sag dem Gründer Bescheid.':f==='resource-exhausted'?'Heute sind zu viele Anfragen gekommen. Versuch es morgen noch einmal.':'Keine Verbindung zur Datenbank. Öffne die Seite direkt in Chrome oder Safari, nicht in WhatsApp oder Instagram, und probier es auch mit mobilen Daten statt WLAN.')+' (Fehler: '+f+')'}
 offen=null;window.vxGlocke?.('m');
 keep({id,name:d.name,rapid});$('smsg').textContent='';$('mail').value='';$('ds').checked=false;watch()});
// Mehrere Leute auf einem Gerät: frühere Anfragen bleiben gemerkt und lassen sich wieder öffnen
const AK='vortex-weitere';let andere=[];try{andere=JSON.parse(localStorage.getItem(AK))||[]}catch{}
const mehr=()=>{try{andere.length?localStorage.setItem(AK,JSON.stringify(andere)):localStorage.removeItem(AK)}catch{}
 $('andere').replaceChildren(...(andere.length?[Object.assign(document.createElement('p'),{textContent:'Weitere Anfragen auf diesem Gerät:'}),...andere.map(q=>{const b=document.createElement('button');b.type='button';b.className='btn';b.style.cssText='background:#fff;color:#0a130e;margin:0 8px 8px 0';b.textContent=q.name;b.onclick=()=>{andere=andere.filter(x=>x.id!==q.id);if(req)andere.push(req);keep(q);mehr();watch()};return b})]:[]))};
$('noch').onclick=()=>{if(req)andere.push(req);if(stop)stop();stop=null;keep(null);mehr();$('st').hidden=true;$('fcol').hidden=false;for(const i of['nick','mail'])$(i).value='';const c=document.querySelector('[name=mem]:checked');if(c)c.checked=false;$('smsg').textContent='';show();$('nick').focus()};
mehr();
// Löschung anfragen: Der Gründer sieht die Anfrage sofort im Ersteller
$('weg').onclick=async()=>{const b=$('weg');if(!b.dataset.s){b.dataset.s=1;b.textContent='Wirklich alles löschen?';setTimeout(()=>{delete b.dataset.s;b.textContent='Meine Daten löschen'},4000);return}
 b.disabled=true;try{const db=await window.claude.use('db');await Promise.race([db.doc('loesch/'+req.id).set({sent:vxHeute()}),new Promise((_,n)=>setTimeout(n,15000))]);keep({...req,weg:true});b.hidden=true;$('weg-t').textContent='Deine Löschung ist angefragt. Der Gründer löscht deine Daten so schnell wie möglich, spätestens in einem Monat.'}catch{$('weg-t').textContent='Das hat nicht geklappt. Versuch es noch einmal oder schreib an ghost4ops8@gmail.com.'}b.disabled=false};
watch();
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('msg').textContent);$('copy').textContent='Kopiert'}catch{getSelection().selectAllChildren($('msg'));$('copy').textContent='Text markiert, jetzt kopieren'}setTimeout(()=>$('copy').textContent='Text kopieren',2500)});
}
// Den Shop nur verlinken, wenn er offen ist
(async()=>{const db=await window.claude?.use?.('db');db?.doc('settings/shop').onSnapshot(d=>{document.getElementById('zum-shop').style.display=d.exists&&d.data().offen===true?'':'none'},()=>{})})();
