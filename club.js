// Club-Seite: Anfrage, Stand der Anfrage, Vorschau der Karte
{
const $=i=>document.getElementById(i);
// Vorschau der echten Karte, erst zeichnen, wenn kurz nicht getippt wurde
let warte=0,letzter=null;const vorschau=()=>{const n=$('nick').value.trim()||'Dein Name';if(n===letzter)return;clearTimeout(warte);warte=setTimeout(()=>{letzter=n;vxKarte.zeigen($('card'),{name:n,r:1}).catch(()=>{letzter=null})},letzter===null?0:500)};
const VERSION='2027-01-01',show=vorschau;
const miss=(i,n)=>{const e=$(i),bad=!e.value.trim()||!e.validity.valid;if(bad){$('smsg').textContent=e.value.trim()?n+' ist nicht richtig ausgefüllt.':'Bitte fülle noch aus: '+n+'.';e.focus()}return bad};
for(const e of['input','change'])$('ausweis').addEventListener(e,show);show();
const halt=(t,i)=>{$('smsg').textContent=t;$(i).focus();return false};
const okay=()=>{if(miss('nick','Vor- und Nachname'))return false;if(!document.querySelector('[name=mem]:checked'))return halt('Bitte wähle noch aus, ob du Mitglied beim SK Rapid bist.','mem-ja');
 if(miss('mail','Deine E-Mail'))return false;if(!/^[^ @/]+@[^ @/]+[.][^ @/]+$/.test($('mail').value.trim()))return halt('Deine E-Mail ist nicht vollständig. Sie sieht zum Beispiel so aus: name@gmail.com','mail');
 return ($('ds').checked||halt('Setz bitte den Haken. Ohne deine Zustimmung dürfen wir nichts speichern.','ds'))};
// Stand der Anfrage: der zufällige Schlüssel bleibt auf dem Gerät des Fans, nur damit sieht er seine Antwort
// Datenbank direkt über das Web ansprechen, ohne das große Firebase-Programm
const direkt=(p,o={})=>{const F=window.VORTEX.firebase;return fetch('https://firestore.googleapis.com/v1/projects/'+F.projectId+'/databases/(default)/documents/'+p+(p.includes('?')?'&':'?')+'key='+F.apiKey,{...o,signal:window.AbortSignal?.timeout?.(12000)})};
// Einladungslink: index.html#von=12. Gemerkt wird nur die Mitgliedsnummer, und nur bis der Tab zu ist.
let von=0;const einladung=()=>{const m=location.hash.match(/^#von=([1-9][0-9]{0,4})$/);if(m){von=+m[1];try{sessionStorage.setItem('vortex-von',von)}catch{}history.replaceState(null,'','index.html#ausweis');$('ausweis').scrollIntoView()}else if(!von)try{von=+sessionStorage.getItem('vortex-von')||0}catch{}
 $('von').hidden=!von;$('von').textContent=von?'Mitglied Nr. '+String(von).padStart(3,'0')+' hat dich eingeladen.':''};einladung();
const KEY='vortex-anfrage',RK=['','Chef','Manager'];let req=null,stop=null,offen=null;
try{req=JSON.parse(localStorage.getItem(KEY))}catch{}
const keep=q=>{req=q;try{q?localStorage.setItem(KEY,JSON.stringify(q)):localStorage.removeItem(KEY)}catch{}};
const lvl=d=>RK[Math.max(1,Math.min(3,d.r||1))-1];
const view=(t,p,again)=>{$('fcol').hidden=true;$('st').hidden=false;$('st-t').textContent=t;$('st-p').textContent=p;$('again').hidden=!again;$('st-k').hidden=$('st-m').hidden=true;$('echt').hidden=true;$('card').hidden=false;$('weg').hidden=!!again;$('noch').hidden=$('geraet').hidden=!!again;$('ger-t').textContent='';$('weg-t').textContent=req?.weg?'Deine Löschung ist angefragt. Der Gründer löscht deine Daten so schnell wie möglich, spätestens in einem Monat.':'';if(req?.weg)$('weg').hidden=true};
const paint=d=>{$('nick').value=req.name;const c=document.querySelector('[name=mem][value='+(['ja','nein'].includes(req.rapid)?req.rapid:'ka')+']');c.checked=true;show();
 if(!d)return view('Anfrage gestellt',req.mail?'Deine Anfrage ist beim Gründer. Er meldet sich per E-Mail bei dir.':'Deine Anfrage ist beim Gründer. Sobald er entschieden hat, steht die Antwort hier. Öffne die Seite dafür wieder auf diesem Gerät. Willst du sie auf einem anderen sehen, tippe auf „Auf PC oder Handy öffnen“.');
 if(d.s==='ja'){view('Du bist dabei!','Der Gründer hat deine Anfrage angenommen. Willkommen bei VORTEX, '+req.name+'!'+(lvl(d)?' Dein Rang: '+lvl(d)+'.':'')+(d.r>=2?' Du darfst jetzt '+(d.r>=3?'Mitglieder annehmen und den Shop bearbeiten':'neue Mitglieder annehmen')+'. Öffne dafür unten auf der Seite „Ersteller“ und melde dich mit der E-Mail an, mit der du Mitglied geworden bist.':''));$('st-k').hidden=false;vxKarte.zeigen($('echt'),{name:d.name||req.name,nr:d.nr,since:d.since,r:d.r,q:d.q}).then(()=>{$('echt').hidden=false;$('card').hidden=true}).catch(()=>{});$('st-k').href='karte.html#'+req.id;$('st-m').hidden=false;return}
 if(d.s==='nein')return view('Anfrage abgelehnt','Der Gründer hat deine Anfrage leider nicht angenommen.',true);
 if(d.s==='alt')return view('Neuer Karten-Link','Der Gründer hat deinen Karten-Link aus Sicherheitsgründen erneuert. Frag ihn nach dem neuen Link.',true);
 try{localStorage.removeItem(KEY)}catch{}
 view('Mitgliedschaft beendet','Du bist kein VORTEX-Mitglied mehr. Deine Daten sind gelöscht.',true)};
const watch=async()=>{if(stop)stop();stop=null;if(!req)return;paint(null);if(req.mail)return;const id=req.id;let live=false;
 direkt('status/'+id).then(async r=>{if(!r.ok||live||req?.id!==id)return;const x=(await r.json()).fields||{};paint(Object.fromEntries(Object.entries(x).map(([k,v])=>[k,v.integerValue!=null?+v.integerValue:v.doubleValue??v.stringValue])))}).catch(()=>{});
 const db=await window.claude?.use?.('db');if(db&&req?.id===id)stop=db.doc('status/'+id).onSnapshot(s=>{if(s.metadata?.fromCache&&!s.exists)return;live=true;if(req?.id===id)paint(s.exists?s.data():null)},()=>{})};
$('again').onclick=()=>{if(stop)stop();stop=null;keep(null);$('st').hidden=true;$('fcol').hidden=false;$('smsg').textContent='';show()};
$('send').addEventListener('click',async()=>{if(req||$('send').disabled||!okay())return;$('send').disabled=true;$('smsg').textContent='Wird gesendet …';
 const v=i=>$(i).value.trim(),wer=v('nick')+'|'+v('mail');if(offen?.wer!==wer)offen=null;const id=offen?.id||crypto.randomUUID(),rapid=document.querySelector('[name=mem]:checked').value;
 // ds hält fest, welchem Stand der Datenschutzerklärung zugestimmt wurde (Nachweis nach Art. 7 DSGVO)
 // alter 'u18' heißt: hat bestätigt, mindestens 14 zu sein (der Wert ist in den Firebase-Regeln fest)
 const d={name:v('nick'),mail:v('mail'),rapid,alter:'u18',ds:VERSION,status:'neu',sent:vxHeute(),...(von?{von}:{})};
 // Verstecktes Feld gegen Bots. Füllt es der Browser von selbst aus, reicht ein zweiter Tipp.
 if($('web').value){$('web').value='';$('send').disabled=false;return $('smsg').textContent='Fast geschafft: Tippe bitte noch einmal auf „Anfrage stellen“.'}
 // Weg 1: einfache Web-Anfrage. Klappt auch, wenn Virenschutz oder Schulnetz die Dauerverbindung zur Datenbank blockiert.
 // Zu jeder Anfrage gehört ein Eintrag unter "mails". Beides entsteht nur zusammen, deshalb geht jede E-Mail nur einmal.
 const mk=d.mail.toLowerCase(),F=window.VORTEX.firebase,felder=o=>Object.fromEntries(Object.entries(o).map(([k,x])=>[k,typeof x==='number'?{integerValue:String(x)}:{stringValue:x}])),post=o=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}),
  ort='projects/'+F.projectId+'/databases/(default)/documents',neuDok=(p,o)=>({update:{name:ort+'/'+p,fields:felder(o)},currentDocument:{exists:false}});
 let f=null,doppelt=false;
 try{let r=await fetch('https://firestore.googleapis.com/v1/'+ort+':commit?key='+F.apiKey,{...post({writes:[neuDok('people/'+id,d),neuDok('mails/'+mk,{id})]}),signal:window.AbortSignal?.timeout?.(12000)});
  // Kennen die Regeln die Einladung noch nicht, geht die Anfrage ohne sie
  if(r.status===403&&d.von){delete d.von;r=await fetch('https://firestore.googleapis.com/v1/'+ort+':commit?key='+F.apiKey,{...post({writes:[neuDok('people/'+id,d),neuDok('mails/'+mk,{id})]}),signal:window.AbortSignal?.timeout?.(12000)})}
  if(r.status===403||r.status===409){const i=await direkt('mails/info');
   // 404: Die Regel gilt. Dann ist die E-Mail vergeben, außer der Eintrag stammt von genau dieser Anfrage (erster Versuch kam doch an).
   if(i.status===404)doppelt=!(await direkt('mails/'+encodeURIComponent(mk),{...post({fields:felder({id})}),method:'PATCH'})).ok;
   // Alte Regeln in Firebase: Anfrage wie früher ohne den Eintrag
   else{r=await direkt('people?documentId='+id,post({fields:felder(d)}));if(!r.ok&&r.status!==409)f='web-'+r.status}}
  else if(!r.ok)f='web-'+r.status}catch(e){f=e?.name==='TimeoutError'?'zeit':'netz'}
 // Weg 2: normale Verbindung, falls Weg 1 blockiert ist
 if(f)try{const db=await Promise.race([window.claude.use('db'),new Promise(n=>setTimeout(()=>n(null),12000))]);if(!db)throw{code:'laden'};
  const zeit=p=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n({code:'zeit'}),15000))]);
  try{const w=db.batch();w.set(db.doc('people/'+id),d);w.set(db.doc('mails/'+mk),{id});await zeit(w.commit())}
  catch(e){if(e?.code!=='permission-denied')throw e;let gilt=true;try{await zeit(db.doc('mails/info').get())}catch(x){if(x?.code!=='permission-denied')throw x;gilt=false}
   if(gilt)try{await zeit(db.doc('mails/'+mk).set({id}))}catch(x){if(x?.code!=='permission-denied')throw x;doppelt=true}
   else await zeit(db.doc('people/'+id).set(d))}f=null}catch(e){f+=', '+(e?.code||e?.name||'unbekannt')}
 if(doppelt){offen=null;$('send').disabled=false;$('smsg').textContent='Mit dieser E-Mail gibt es schon eine Anmeldung. Jede E-Mail geht nur einmal. Warst du das? Dann öffne die Seite auf dem Gerät, mit dem du dich angemeldet hast. Sonst nimm eine andere E-Mail oder schreib an ghost4ops8@gmail.com.';return $('mail').focus()}
 $('send').disabled=false;if(f){offen={id,wer};$('smsg').textContent=(f.includes('permission')?'Die Datenbank hat die Anfrage abgelehnt.':'Dein Browser oder dein Netz blockiert die Verbindung zur Datenbank.')+' Du kannst dich trotzdem anmelden: Schick deine Anfrage einfach per E-Mail. (Fehler: '+f+')';
  // Weg 3: E-Mail. Der Gründer fügt sie im Ersteller bei „Von Hand einfügen“ ein.
  const t='VORTEX Beitrittsanfrage\nName: '+d.name+'\nE-Mail: '+d.mail+'\nMitglied beim SK Rapid: '+({ja:'Ja',nein:'Nein'}[rapid]||'Keine Angabe')+'\nIch bin mindestens 14 Jahre alt und stimme der Datenschutzerklärung vom '+VERSION+' zu.',an='ghost4ops8@gmail.com',q=encodeURIComponent,k=(x,h)=>{const a=document.createElement('a');a.className='btn hell';a.style.cssText='margin:12px 8px 0 0';a.textContent=x;a.href=h;a.target='_blank';a.rel='noopener';return a},c=document.createElement('button');
  c.type='button';c.className='btn hell';c.style.cssText='margin:12px 0 0';c.textContent='Text kopieren';c.onclick=async()=>{try{await navigator.clipboard.writeText('An: '+an+'\n\n'+t);c.textContent='Kopiert'}catch{c.textContent='Kopieren blockiert'}};
  const w=document.createElement('div');w.append(k('Mit Gmail schicken','https://mail.google.com/mail/?view=cm&fs=1&to='+q(an)+'&su='+q('VORTEX Beitrittsanfrage')+'&body='+q(t)),k('Andere Mail-App','mailto:'+an+'?subject='+q('VORTEX Beitrittsanfrage')+'&body='+q(t)),c);return $('smsg').append(w)}
 offen=null;window.vxGlocke?.('m');
 keep({id,name:d.name,rapid});$('smsg').textContent='';$('mail').value='';$('ds').checked=false;watch()});
// Mehrere Leute auf einem Gerät: frühere Anfragen bleiben gemerkt und lassen sich wieder öffnen
const AK='vortex-weitere';let andere=[];try{andere=JSON.parse(localStorage.getItem(AK))||[]}catch{}
const mehr=()=>{try{andere.length?localStorage.setItem(AK,JSON.stringify(andere)):localStorage.removeItem(AK)}catch{}
 $('andere').replaceChildren(...(andere.length?[Object.assign(document.createElement('p'),{textContent:'Weitere Anfragen auf diesem Gerät:'}),...andere.map(q=>{const b=document.createElement('button');b.type='button';b.className='btn hell';b.style.cssText='margin:0 8px 8px 0';b.textContent=q.name;b.onclick=()=>{andere=andere.filter(x=>x.id!==q.id);if(req)andere.push(req);keep(q);mehr();watch()};return b})]:[]))};
$('noch').onclick=()=>{if(req)andere.push(req);if(stop)stop();stop=null;keep(null);mehr();$('st').hidden=true;$('fcol').hidden=false;for(const i of['nick','mail'])$(i).value='';const c=document.querySelector('[name=mem]:checked');if(c)c.checked=false;$('smsg').textContent='';show();$('nick').focus()};
mehr();
// Anderes Gerät: Der Link bringt die eigene Anfrage mit. Alles hinter dem # bleibt im Browser und geht an keinen Server.
$('geraet').onclick=async()=>{const u=new URL('index.html',location.href);u.search='';u.hash='da='+req.id+'&r='+(req.rapid||'ka')+'&n='+encodeURIComponent(req.name);const l=u.href,t=x=>$('ger-t').textContent=x,nur=' Schick ihn nur dir selbst: Wer den Link hat, sieht deine Karte.';
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:'VORTEX Mitgliedschaft',url:l});return t('Öffne den Link jetzt auf dem anderen Gerät.'+nur)}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(l);t('Link kopiert. Schick ihn dir, zum Beispiel per E-Mail, und öffne ihn auf dem anderen Gerät.'+nur)}catch{t(l);getSelection().selectAllChildren($('ger-t'))}};
const holen=()=>{const m=location.hash.match(/^#da=([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})&r=(ja|nein|ka)&n=([^&]{1,400})$/);if(!m)return false;let n='';try{n=decodeURIComponent(m[3]).trim().slice(0,40)}catch{}history.replaceState(null,'','index.html#ausweis');if(!n)return false;
 if(req?.id!==m[1]){andere=andere.filter(x=>x.id!==m[1]);if(req)andere.push(req);keep({id:m[1],name:n,rapid:m[2]});mehr()}return true};
if(holen())$('ausweis').scrollIntoView();
addEventListener('hashchange',()=>{einladung();if(holen())watch()});
// Am PC schickt die Enter-Taste das Formular ab
for(const i of['nick','mail'])$(i).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('send').click()}});
// Löschung anfragen: Der Gründer sieht die Anfrage sofort im Ersteller
$('weg').onclick=async()=>{const b=$('weg');if(!b.dataset.s){b.dataset.s=1;b.textContent='Wirklich alles löschen?';setTimeout(()=>{delete b.dataset.s;b.textContent='Meine Daten löschen'},4000);return}
 b.disabled=true;try{const db=await window.claude.use('db');await Promise.race([db.doc('loesch/'+req.id).set({sent:vxHeute()}),new Promise((_,n)=>setTimeout(n,15000))]);keep({...req,weg:true});b.hidden=true;$('weg-t').textContent='Deine Löschung ist angefragt. Der Gründer löscht deine Daten so schnell wie möglich, spätestens in einem Monat.'}catch{$('weg-t').textContent='Das hat nicht geklappt. Versuch es noch einmal oder schreib an ghost4ops8@gmail.com.'}b.disabled=false};
watch();
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('msg').textContent);$('copy').textContent='Kopiert'}catch{getSelection().selectAllChildren($('msg'));$('copy').textContent='Text markiert, jetzt kopieren'}setTimeout(()=>$('copy').textContent='Text kopieren',2500)});
}
// Nächstes Spiel aus spielplan.json
window.vxSpiele?.laden().then(({spiele})=>{const $=i=>document.getElementById(i),s=vxSpiele.naechste(spiele)[0];if(!s)return;$('sp-w').textContent='Nächstes Spiel, '+s.w;$('sp-p').textContent=s.h+' gegen '+s.g;$('sp-d').textContent=vxSpiele.tag(s.d)+(s.s==='offen'?'':', '+vxSpiele.uhr(s.d)+' Uhr')+'. '+vxSpiele.noch(s.d);$('spiel').hidden=false}).catch(()=>{});
