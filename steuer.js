// Bestellungen, Belege und Verkaufs-Zähler. Für den Gründer und Manager (3 Sterne), H.chef heißt Gründer.
window.vxSteuer=(db,H)=>{
const $=i=>document.getElementById(i),{el,btn,sure,run,say,iso,de,card}=H,A=window.ANGABEN,NR=n=>'B-'+String(n).padStart(4,'0');
const eur=x=>(x<0?'-':'')+Math.abs(x).toFixed(2).replace('.',',')+' €',zahl=t=>{const v=Number(String(t).trim().replace(/\s|€/g,'').replace(',','.'));return String(t).trim()&&v>0&&v<100000?Math.round(v*100)/100:null};
let orders=[],wahl=null;
const feld=(t,k)=>(t.match(new RegExp('^'+k+': (.+)$','m'))||[])[1]||'';
const posten=t=>t.split('\n').filter(z=>/^\d+ × .+: [\d.,]+ €$/.test(z)||/^Versand: /.test(z));
const summe=t=>{const m=feld(t,'Gesamt').match(/[\d,]+/);return m?zahl(m[0]):null};
const widerruf=o=>/^WIDERRUF\n/.test(o.text||'');
const mail=(an,betreff,text)=>{location.href='mailto:'+encodeURIComponent(an)+'?subject='+encodeURIComponent(betreff)+'&body='+encodeURIComponent(text)};
const verkaeufer=()=>[A.name,A.strasse,A.ort+', Österreich','E-Mail: '+A.mail,...(/^ATU\d{8}$/.test((A.uid||'').replace(/\s/g,''))?['UID-Nummer: '+A.uid]:[])].join('\n');
const fehlt=()=>window.ANGABEN_FEHLT();
// ---- Beleg
const belegText=(b,storno)=>{const s=storno?b.storno:b;return[(storno?'STORNO ':'')+'BELEG '+NR(s.nr),'','Verkäufer:',b.von,'','Ausgestellt am: '+de(s.datum),...(storno?['Storniert Beleg '+NR(b.nr)+' vom '+de(b.datum)]:['Tag der Lieferung: '+de(b.lieferung)]),...(b.kunde?['Kunde: '+b.kunde]:[]),'',...b.posten,'',(storno?'Zurückgezahlt: ':'Gesamt: ')+eur(b.betrag),(storno?'Ursprünglich bezahlt: ':'Bezahlt: ')+b.art,...(b.ust?['',b.ust+'.']:[])].join('\n')};
const zeigen=(o,storno)=>{const t=belegText(o.beleg,storno);$('be-t').textContent=t;$('be-m').onclick=()=>mail(feld(o.text,'E-Mail'),'VORTEX Beleg '+NR((storno?o.beleg.storno:o.beleg).nr),t);$('be-p').onclick=()=>print();$('bed').showModal()};
$('be-x').onclick=()=>$('bed').close();
// Fortlaufende Nummer aus einem gemeinsamen Zähler, damit keine fehlt und keine doppelt ist
const nummer=async t=>{const c=db.doc('settings/belegnr'),s=await t.get(c),m=orders.reduce((a,o)=>Math.max(a,o.beleg?.nr||0,o.beleg?.storno?.nr||0),0),n=Math.max(s.exists?+s.data().n||0:0,m)+1;return[n,()=>t.set(c,{n})]};
const bezahlt=o=>{const f=fehlt().filter(k=>['name','strasse','ort','umsatzsteuer'].includes(k));if(f.length)return say('Für einen Beleg fehlt noch der Verkäufer. Trag zuerst Name und Adresse des Erwachsenen in angaben.js ein.');wahl=o;$('bz-b').value=summe(o.text)?.toFixed(2).replace('.',',')||'';$('bz-d').value=$('bz-l').value=o.paidAt||iso(new Date());$('bz-a').value=/Zahlung: Bar/.test(o.text)?'Bar':'Überweisung';$('bz-m').textContent='';$('bzd').showModal()};
$('bz-x').onclick=()=>$('bzd').close();
$('bzf').onsubmit=async e=>{e.preventDefault();const b=zahl($('bz-b').value),o=wahl,d=$('bz-d').value,p=posten(o.text);if(!b)return $('bz-m').textContent='Der Betrag stimmt nicht. Schreib ihn zum Beispiel so: 14,90';if(d>iso(new Date()))return $('bz-m').textContent='Das Datum liegt in der Zukunft.';
 if(!p.length)return $('bz-m').textContent='In dieser Bestellung stehen keine Artikel. Lösch sie und trag den Verkauf neu ein.';
 let nr;if(await run(()=>db.runTransaction(async t=>{const r=db.doc('orders/'+o.id),s=await t.get(r);if(!s.exists||s.data().beleg)throw{vx:'Dafür gibt es schon einen Beleg.'};const[n,z]=await nummer(t);nr=n;z();t.update(r,{paid:true,beleg:{nr:n,datum:d,lieferung:$('bz-l').value||d,betrag:b,art:$('bz-a').value,posten:p,kunde:feld(o.text,'Name'),von:verkaeufer(),ust:A.umsatzsteuer||''}})}))){if(schluessel(o))await freigeben(o);say('Beleg '+NR(nr)+' ist gespeichert. Gib ihn dem Käufer.')}$('bzd').close()};
// Automatik: Aus einer bezahlten Bestellung wird von selbst ein Beleg, sobald der Verkäufer eingetragen ist
const zahlart=t=>{const z=feld(t,'Zahlung');return /^Bar/.test(z)?'Bar':z||'Online'},verkaeuferDa=()=>!fehlt().some(k=>['name','strasse','ort','umsatzsteuer'].includes(k)),geht=o=>verkaeuferDa()&&!widerruf(o)&&o.art!=='ausgabe'&&posten(o.text).length>0&&!!summe(o.text);
const auto=(o,tag)=>db.runTransaction(async t=>{const r=db.doc('orders/'+o.id),s=await t.get(r);if(!s.exists||s.data().beleg)return;const[n,z]=await nummer(t);z();t.update(r,{paid:true,paidAt:tag,beleg:{nr:n,datum:tag,lieferung:tag,betrag:summe(o.text),art:zahlart(o.text),posten:posten(o.text),kunde:feld(o.text,'Name'),von:verkaeufer(),ust:A.umsatzsteuer||''}})});
const geldDa=async o=>{if(await run(()=>geht(o)?auto(o,iso(new Date())):db.doc('orders/'+o.id).update({paid:true,paidAt:iso(new Date())}))&&schluessel(o))await freigeben(o)};
// 3D-Datei: Nach der Zahlung kommt eine Kopie unter den geheimen Schlüssel aus der Bestellung, dann geht der Link des Käufers
const schluessel=o=>!widerruf(o)&&/^\d+ × 3D-Datei/m.test(o.text)?(o.text.match(/download\.html#([0-9a-f-]{36})$/)||[])[1]:'';
const freigeben=o=>run(async()=>{const v=await db.doc('downloads/vorlage').get();if(!v.exists)throw{vx:'Die 3D-Datei fehlt noch. Der Gründer muss sie zuerst unter „Merch“ hochladen.'};await db.doc('downloads/'+schluessel(o)).set({name:v.data().name,daten:v.data().daten,seit:iso(new Date())})},'Das Geld ist da, und der Download ist freigeschaltet.');
// Ältere bezahlte Bestellungen bekommen ihren Beleg nachträglich, eine nach der anderen
let laeuft=false;const nachholen=async()=>{if(laeuft)return;laeuft=true;try{for(const o of orders.filter(o=>o.paid&&!o.beleg&&o.paidAt&&geht(o)).sort((a,b)=>a.paidAt<b.paidAt?-1:1))await auto(o,o.paidAt)}catch{}finally{laeuft=false}};
const stornieren=async o=>{if(await run(()=>db.runTransaction(async t=>{const r=db.doc('orders/'+o.id),s=await t.get(r),b=s.data().beleg;if(!b||b.storno)throw{vx:'Dieser Beleg ist schon storniert.'};const[n,z]=await nummer(t);z();t.update(r,{beleg:{...b,storno:{nr:n,datum:iso(new Date())}}})}),'Storniert. Gib dem Käufer das Geld zurück und schick ihm den Storno-Beleg.')&&schluessel(o))db.doc('downloads/'+schluessel(o)).delete().catch(()=>{})};
// ---- E-Mails
const bestaetigung=o=>{const B=vxBelehrung(A),u=x=>new URL(x,location.href.split(/[?#]/)[0]).href,bar=/Zahlung: Bar/.test(o.text);
 mail(feld(o.text,'E-Mail'),'VORTEX '+(bar?'Reservierung ':'Bestellung ')+feld(o.text,'Bestellnummer'),'Hallo '+feld(o.text,'Name')+',\n\n'+(bar?'danke für deine Reservierung! Sie verpflichtet dich zu nichts. Schreib mir, wann und wo wir uns treffen können.':'danke für deine Bestellung! Hiermit bestätigen wir sie.')+'\n\n'+o.text+'\n\nAlle Preise sind Endpreise. '+A.umsatzsteuer+'.\n'+(bar?'':'Lieferzeit nach Zahlungseingang: '+A.lieferzeit+'\n')+'\nVERKÄUFER\n'+verkaeufer()+'\n\nGESETZLICHE GEWÄHRLEISTUNG\nFür neue Waren gelten zwei Jahre ab Übergabe. EU-Label dazu: '+u('img/gewaehrleistung.png')+'\nEinkaufsbedingungen: '+u('agb.html')+(bar?'':'\n\nWIDERRUFSRECHT\n'+B.recht.join('\n\n')+(schluessel(o)?'\n\nFÜR DIE 3D-DATEI: Du hast ausdrücklich zugestimmt, dass du die Datei sofort nach der Zahlung laden kannst, und bestätigt, dass dein Widerrufsrecht dafür mit der Freischaltung erlischt. Bis dahin kannst du 14 Tage ab der Bestellung widerrufen.':'')+'\n\nFOLGEN DES WIDERRUFS\n'+B.folgen.join('\n\n')+'\n\nMUSTER-WIDERRUFSFORMULAR\n'+B.formular)+'\n\nVORTEX')};
const eingang=o=>mail(feld(o.text,'E-Mail'),'VORTEX: Dein Widerruf ist eingegangen','Hallo '+feld(o.text,'Name')+',\n\nhiermit bestätigen wir, dass wir deinen Widerruf erhalten haben:\n\n'+o.text+'\n\nSchick die Ware bitte innerhalb von 14 Tagen zurück an:\n'+verkaeufer()+'\n\nDas Geld bekommst du spätestens 14 Tage nach Eingang deines Widerrufs zurück. Wir dürfen damit warten, bis die Ware da ist oder du zeigst, dass du sie abgeschickt hast.\n\nVORTEX');
// ---- Karten bei den Bestellungen
const bestellungen=()=>{const l=orders.filter(o=>o.art!=='ausgabe').sort((a,b)=>a.done-b.done||(a.sent<b.sent?1:-1));
 const karte=o=>{const w=widerruf(o),b=o.beleg;return card([el('h3','',w?'Widerruf':o.done?'Erledigt':'Offen'),el('span','r',w?(o.done?'Erledigt':'Bitte heute bestätigen'):b?.storno?'Storniert':o.paid?'Bezahlt':'Noch nicht bezahlt'),el('p','',o.text+(b?'\nBeleg: '+NR(b.nr)+(b.storno?', Storno: '+NR(b.storno.nr):''):''))],[
 ...(w?[btn('Eingang bestätigen',()=>eingang(o),'go')]:[btn('Bestätigung schicken',()=>bestaetigung(o)),
 ...(b?[btn('Beleg ansehen',()=>zeigen(o)),...(b.storno?[btn('Storno-Beleg ansehen',()=>zeigen(o,true))]:H.chef?[sure('Stornieren',()=>stornieren(o),'Geld zurückgeben?')]:[])]:o.paid?[btn('Beleg erstellen',()=>bezahlt(o),'go'),btn('Doch nicht bezahlt',()=>run(()=>db.doc('orders/'+o.id).update({paid:false})))]:[btn('Geld ist da',()=>geldDa(o),'go')])]),
 ...(schluessel(o)&&o.paid&&!b?.storno?[btn('Download freischalten',()=>freigeben(o))]:[]),
 btn(o.done?'Wieder öffnen':'Erledigt',()=>run(()=>db.doc('orders/'+o.id).update({done:!o.done}))),
 ...(b||!H.chef?[]:[sure('Löschen',()=>run(()=>db.doc('orders/'+o.id).delete(),'Gelöscht.'))])])},auf=l.filter(o=>!o.done),weg=l.filter(o=>o.done);
 // Erledigte verschwinden aus der Liste und bleiben eingeklappt darunter, weil Belege aufgehoben werden müssen
 const alt=$('ord').querySelector('details')?.open,d=el('details','m');d.open=!!alt;d.append(el('summary','','Erledigte ('+weg.length+')'),...weg.map(karte));
 $('ord').replaceChildren(...(auf.length?auf.map(karte):[el('p','e','Keine offenen Bestellungen.')]),...(weg.length?[d]:[]))};
// ---- Verkaufs-Zähler: zählt bezahlte Sachen im laufenden Jahr von selbst, stornierte nicht.
// Ziel, Gewinn und Korrektur stehen in orders/zaehler, weil das nicht öffentlich sein soll.
let Z={};const wert=(k,s)=>typeof Z[k]==='number'?Z[k]:s,ART=['schal','sturmhaube','fahne','sticker','anhaenger','datei','anderes'],NAME={schal:'Schals',sturmhaube:'Sturmhauben',fahne:'Fahnen',sticker:'Sticker',anhaenger:'Schlüsselanhänger',datei:'3D-Dateien',anderes:'Andere'},jahr=()=>String(new Date().getFullYear());
const gewinn=k=>wert('g_'+k,{schal:3,sturmhaube:3.13,fahne:2.88,sticker:.49,anhaenger:.7,datei:.5,anderes:0}[k]),plus=k=>Z.jahr===jahr()?wert('k_'+k,0):0,ziel=()=>wert('ziel',3333),t=x=>x.toLocaleString('de-AT',{maximumFractionDigits:2}).replace(/\s/g,'.');
const verkauft=()=>orders.filter(o=>o.art!=='ausgabe'&&!widerruf(o)&&(o.paid||o.beleg)&&!o.beleg?.storno&&(o.beleg?.datum||o.paidAt||o.sent||'').startsWith(jahr()));
const zaehlen=l=>{const n={schal:0,sturmhaube:0,fahne:0,sticker:0,anhaenger:0,datei:0,anderes:0};for(const o of l)for(const z of posten(o.text)){const m=z.match(/^(\d+) × (.+)$/);if(m)n[/^3D-Datei/.test(m[2])?'datei':/schal/i.test(m[2])?'schal':/sturmhaube/i.test(m[2])?'sturmhaube':/fahne/i.test(m[2])?'fahne':/sticker/i.test(m[2])?'sticker':/schlüsselanhänger/i.test(m[2])?'anhaenger':'anderes']+=+m[1]}return n};
const zaehler=()=>{const l=verkauft(),a=zaehlen(l),n=Object.fromEntries(ART.map(k=>[k,Math.max(0,a[k]+plus(k))])),alle=ART.reduce((x,k)=>x+n[k],0),g=Math.round(ART.reduce((x,k)=>x+n[k]*gewinn(k),0)*100)/100,geld=f=>l.filter(f).reduce((x,o)=>x+(o.beleg?.betrag||summe(o.text)||0),0),ein=geld(()=>true)+Math.max(0,plus('schal'))*10+Math.max(0,plus('sturmhaube'))*8+Math.max(0,plus('fahne'))*13+Math.max(0,plus('sticker'))*.5+Math.max(0,plus('anhaenger'))*1+Math.max(0,plus('datei'))*.5,bar=geld(o=>(o.beleg?.art||zahlart(o.text))==='Bar');
 $('sz-j').textContent='Verkauft im Jahr '+jahr();$('sz-n').textContent=t(alle)+' / '+t(ziel());$('sz-b').max=ziel();$('sz-b').value=Math.min(alle,ziel());$('sz-g').textContent='Gewinn: '+t(g)+' €';
 $('sz-l').textContent=ART.filter(k=>k!=='anderes'||n[k]).map(k=>NAME[k]+': '+t(n[k])+' × '+t(gewinn(k))+' € = '+t(Math.round(n[k]*gewinn(k)*100)/100)+' €').join('\n');
 const w=[];if(alle>=ziel())w.push('STEUER-WARNUNG: '+t(ziel())+' Sachen sind erreicht. Verkauf erst weiter, wenn der Verkäufer mit dem Finanzamt gesprochen hat.');
 if(ein>50000)w.push('Bei 55.000 € Umsatz endet die Umsatzsteuerbefreiung. Sofort mit dem Finanzamt reden.');
 if(ein>15000&&bar>7500)w.push('Der Verkäufer braucht jetzt eine Registrierkasse.');
 if(g>6613.2)w.push('Der Gewinn ist über 6.613,20 €. Der Verkäufer muss sich bei der Sozialversicherung (SVS) melden.');
 if(g>730)w.push('Der Gewinn ist über 730 €. Hat der Verkäufer auch einen Job, muss er eine Steuererklärung machen.');
 $('sz-w').hidden=!w.length;$('sz-w').textContent=w.join('\n\n');
 $('sz-ab').hidden=!n.anderes;if(!$('sz-f').contains(document.activeElement)){$('sz-z').value=ziel();for(const k of ART){$('sz-g-'+k).value=t(gewinn(k)).replace('.','');if(k!=='anderes')$('sz-n-'+k).value=n[k]}}};
$('sz-f').onsubmit=async e=>{e.preventDefault();const m=x=>$('sz-m').textContent=x,ganz=i=>/^\d{1,6}$/.test($(i).value.trim())?+$(i).value.trim():null,z=ganz('sz-z'),d={art:'zaehler',jahr:jahr(),ziel:z};if(!z)return m('Das Ziel muss eine ganze Zahl sein, zum Beispiel 3333.');
 const a=zaehlen(verkauft());for(const k of ART){const x=$('sz-g-'+k).value.trim().replace(',','.'),v=Number(x);if(!x||!(v>=0&&v<1000))return m('Der Gewinn stimmt nicht. Schreib ihn zum Beispiel so: 3 oder 1,50');d['g_'+k]=Math.round(v*100)/100;if(k==='anderes')continue;const n=ganz('sz-n-'+k);if(n===null)return m('Die Anzahl muss eine ganze Zahl sein.');d['k_'+k]=n-a[k]}
 document.activeElement?.blur();if(await run(()=>db.doc('orders/zaehler').set(d)))m('Gespeichert. Neue Verkäufe zählen weiter von selbst dazu.');else m('Speichern hat nicht geklappt. Bitte versuch es noch einmal.')};
// ---- 3D-Datei hochladen (nur Gründer)
if(H.chef){$('df').hidden=false;const m=x=>$('df-m').textContent=x;
 db.doc('downloads/vorlage').get().then(d=>{if(d.exists)m('Hochgeladen: '+d.data().name+' ('+de(d.data().seit)+')')}).catch(()=>m('Veröffentliche zuerst die neuen Regeln in Firebase.'));
 $('df').onsubmit=async e=>{e.preventDefault();const f=$('df-f').files[0];if(!f)return m('Wähle zuerst eine Datei aus.');const art=(f.name.match(/\.(zip|3mf|stl)$/i)||[])[1]?.toLowerCase();if(!art)return m('Das geht nicht. Nimm eine ZIP-, 3MF- oder STL-Datei.');if(f.size>720000)return m('Die Datei ist zu groß. Höchstens 0,7 MB gehen. Pack sie vorher in eine ZIP-Datei, dann wird sie kleiner.');
  $('df-b').disabled=true;m('Wird hochgeladen …');try{const daten=await new Promise((j,n)=>{const r=new FileReader();r.onload=()=>j(r.result.split(',')[1]);r.onerror=n;r.readAsDataURL(f)});await db.doc('downloads/vorlage').set({name:f.name.slice(0,80),daten,seit:iso(new Date())});await db.doc('settings/datei').set({da:true,art,mb:Math.max(.1,Math.round(f.size/1e5)/10)});const alt=await db.doc('products/stl').get();if(alt.exists&&alt.data().del)await db.doc('products/stl').delete();m('Fertig! '+f.name+' ist hochgeladen und kann verkauft werden.')}catch(x){m(x?.code==='permission-denied'?'Veröffentliche zuerst die neuen Regeln in Firebase.':'Das hat nicht geklappt. Bitte versuch es noch einmal.')}$('df-b').disabled=false}}
// ---- Shop öffnen geht erst, wenn alle Pflichtangaben in angaben.js stehen
const bereit=()=>!fehlt().length;
$('sz-f').hidden=!H.chef;H.neu();zaehler();
return{bereit,fehlt:()=>fehlt().length,draw:a=>{Z=a.find(o=>o.id==='zaehler')||{};orders=a.filter(o=>o.id!=='zaehler');bestellungen();zaehler();nachholen()}}};
