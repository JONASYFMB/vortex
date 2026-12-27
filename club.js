// Club-Seite: Anfrage, Stand der Anfrage, Vorschau der Karte
{
const $=i=>document.getElementById(i);
// Vorschau der echten Karte, erst zeichnen, wenn kurz nicht getippt wurde
let warte=0,letzter=null;const vorschau=()=>{const n=$('nick').value.trim()||'Dein Name';if(n===letzter)return;clearTimeout(warte);warte=setTimeout(()=>{letzter=n;vxKarte.zeigen($('card'),{name:n,r:1}).catch(()=>{letzter=null})},letzter===null?0:500)};
const VERSION='2026-12-27',alter=()=>document.querySelector('[name=alter]:checked')?.value||'';
const show=()=>{vorschau();const kind=alter()==='u14';$('eltern').hidden=!kind;$('ds-t').textContent=kind?'Ich bin erziehungsberechtigt und stimme zu, dass VORTEX die Angaben meines Kindes und meine Kontaktdaten für die Mitgliedschaft speichert und verwendet. Ich kann das jederzeit widerrufen.':'Ich stimme zu, dass VORTEX meine Angaben für die Mitgliedschaft speichert und verwendet. Ich kann das jederzeit widerrufen.'};
const miss=(i,n)=>{const e=$(i),bad=!e.value.trim()||!e.validity.valid;if(bad){$('smsg').textContent=e.value.trim()?n+' ist nicht richtig ausgefüllt.':'Bitte fülle noch aus: '+n+'.';e.focus()}return bad};
for(const e of['input','change'])$('ausweis').addEventListener(e,show);show();
for(const e of document.querySelectorAll('[name=alter]'))e.addEventListener('change',()=>{$('ds').checked=false});
const halt=(t,i)=>{$('smsg').textContent=t;$(i).focus();return false};
const okay=()=>{if(miss('nick','Vor- und Nachname'))return false;if(!document.querySelector('[name=mem]:checked'))return halt('Bitte wähle noch aus, ob du Mitglied beim SK Rapid bist.','mem-ja');
 if(!alter())return halt('Bitte wähle noch aus, wie alt du bist.','a-u14');if(miss('mail','Deine E-Mail'))return false;
 if(alter()==='u14'){if(miss('en','Name des Elternteils')||miss('em','E-Mail des Elternteils'))return false;if($('em').value.trim().toLowerCase()===$('mail').value.trim().toLowerCase())return halt('Bitte gib beim Elternteil eine andere E-Mail an als deine eigene.','em')}
 return $('ds').checked||halt(alter()==='u14'?'Ohne Zustimmung eines Elternteils geht es nicht. Setzt bitte gemeinsam den Haken.':'Ohne deine Zustimmung dürfen wir nichts speichern. Setz bitte den Haken.','ds')};
// Stand der Anfrage: der zufällige Schlüssel bleibt auf dem Gerät des Fans, nur damit sieht er seine Antwort
const KEY='vortex-anfrage',RK=['','Chef','Manager'];let req=null,stop=null;
try{req=JSON.parse(localStorage.getItem(KEY))}catch{}
const keep=q=>{req=q;try{q?localStorage.setItem(KEY,JSON.stringify(q)):localStorage.removeItem(KEY)}catch{}};
const lvl=d=>RK[Math.max(1,Math.min(3,d.r||1))-1];
const view=(t,p,again)=>{$('fcol').hidden=true;$('st').hidden=false;$('st-t').textContent=t;$('st-p').textContent=p;$('again').hidden=!again;$('st-k').hidden=true;$('echt').hidden=true;$('card').hidden=false;$('weg').hidden=!!again;$('weg-t').textContent=req?.weg?'Deine Löschung ist angefragt. Der Gründer löscht deine Daten so schnell wie möglich, spätestens in einem Monat.':'';if(req?.weg)$('weg').hidden=true};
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
 const v=i=>$(i).value.trim(),id=crypto.randomUUID(),rapid=document.querySelector('[name=mem]:checked').value,kind=alter()==='u14';
 // ds hält fest, welchem Stand der Datenschutzerklärung zugestimmt wurde (Nachweis nach Art. 7 DSGVO)
 const d={name:v('nick'),mail:v('mail'),rapid,alter:alter(),ds:VERSION,status:'neu',sent:new Date().toLocaleDateString('sv'),...(kind?{en:v('en'),em:v('em')}:{})};
 let ok=true;if(!$('web').value)try{const db=await window.claude.use('db');await Promise.race([db.doc('people/'+id).set(d),new Promise((_,n)=>setTimeout(n,15000))])}catch{ok=false}
 $('send').disabled=false;if(!ok)return $('smsg').textContent='Das hat nicht geklappt. Prüfe dein Internet und versuch es noch einmal.';
 keep({id,name:d.name,rapid});$('smsg').textContent='';for(const i of['mail','en','em'])$(i).value='';$('ds').checked=false;watch()});
// Löschung anfragen: Der Gründer sieht die Anfrage sofort im Ersteller
$('weg').onclick=async()=>{const b=$('weg');if(!b.dataset.s){b.dataset.s=1;b.textContent='Wirklich alles löschen?';setTimeout(()=>{delete b.dataset.s;b.textContent='Meine Daten löschen'},4000);return}
 b.disabled=true;try{const db=await window.claude.use('db');await Promise.race([db.doc('loesch/'+req.id).set({sent:new Date().toLocaleDateString('sv')}),new Promise((_,n)=>setTimeout(n,15000))]);keep({...req,weg:true});b.hidden=true;$('weg-t').textContent='Deine Löschung ist angefragt. Der Gründer löscht deine Daten so schnell wie möglich, spätestens in einem Monat.'}catch{$('weg-t').textContent='Das hat nicht geklappt. Versuch es noch einmal oder schreib an ghost4ops8@gmail.com.'}b.disabled=false};
watch();
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('msg').textContent);$('copy').textContent='Kopiert'}catch{getSelection().selectAllChildren($('msg'));$('copy').textContent='Text markiert, jetzt kopieren'}setTimeout(()=>$('copy').textContent='Text kopieren',2500)});
}
// Den Shop nur verlinken, wenn er offen ist
(async()=>{const db=await window.claude?.use?.('db');db?.doc('settings/shop').onSnapshot(d=>{document.getElementById('zum-shop').style.display=d.exists&&d.data().offen===true?'':'none'},()=>{})})();
