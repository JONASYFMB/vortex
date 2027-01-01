// Karten-Seite: zeigt die Karte zum geheimen Link
{
const $=i=>document.getElementById(i),say=t=>$('p').textContent=t;let akt=null;
$('pdf').onclick=async()=>{$('pdf').disabled=true;try{(await vxKarte.pdf(akt)).save(vxKarte.datei)}catch{say('Das PDF konnte nicht erstellt werden. Lade die Seite neu.')}$('pdf').disabled=false};
$('png').onclick=()=>vxKarte.sichern(akt).catch(()=>say('Das Bild konnte nicht erstellt werden. Lade die Seite neu.'));
const weg=t=>{akt=null;$('box').replaceChildren();$('pdf').hidden=$('png').hidden=true;$('weg').hidden=true;say(t)};
let stop=null;const los=async()=>{stop?.();stop=null;const id=location.hash.slice(1);if(!/^[0-9a-f-]{36}$/.test(id))return weg('Dieser Karten-Link stimmt nicht. Frag den Gründer nach deinem Link.');
 const db=await window.claude?.use?.('db');if(!db)return weg('Keine Verbindung. Prüfe dein Internet und lade die Seite neu.');
 stop=db.doc('status/'+id).onSnapshot(async s=>{const d=s.exists?s.data():null;if(d?.s==='alt')return weg('Dieser Karten-Link gilt nicht mehr. Frag den Gründer nach deinem neuen Link.');if(!d||!['ja','boss'].includes(d.s)||!d.name)return weg('Diese Karte gibt es nicht oder nicht mehr.');
  akt={name:d.name,nr:d.nr,since:d.since,r:d.r,q:d.q,boss:d.s==='boss'};$('t').textContent=akt.boss?'Boss-Karte':'Deine Karte';try{await vxKarte.zeigen($('box'),akt);say('Speichere diese Seite als Lesezeichen, dann hast du deine Karte immer dabei.');$('pdf').hidden=$('png').hidden=false;$('weg').hidden=akt.boss}catch{weg('Die Karte konnte nicht geladen werden. Lade die Seite neu.')}},()=>weg('Die Karte konnte nicht geladen werden. Lade die Seite neu.'))};
$('weg').onclick=async()=>{const b=$('weg');if(!b.dataset.s){b.dataset.s=1;b.textContent='Wirklich alles löschen?';setTimeout(()=>{delete b.dataset.s;b.textContent='Meine Daten löschen'},4000);return}
 b.disabled=true;try{const db=await window.claude.use('db');await Promise.race([db.doc('loesch/'+location.hash.slice(1)).set({sent:vxHeute()}),new Promise((_,n)=>setTimeout(n,15000))]);b.hidden=true;$('weg-t').textContent='Deine Löschung ist angefragt. Der Gründer löscht deine Daten so schnell wie möglich, spätestens in einem Monat.'}catch{$('weg-t').textContent='Das hat nicht geklappt, oder die Löschung ist schon angefragt. Im Zweifel schreib an ghost4ops8@gmail.com.'}b.disabled=false};
addEventListener('hashchange',los);los();
}