// Bestellungen, Belege und Schal-Zähler. Nur für den Gründer.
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
 let nr;if(await run(()=>db.runTransaction(async t=>{const r=db.doc('orders/'+o.id),s=await t.get(r);if(!s.exists||s.data().beleg)throw{vx:'Dafür gibt es schon einen Beleg.'};const[n,z]=await nummer(t);nr=n;z();t.update(r,{paid:true,beleg:{nr:n,datum:d,lieferung:$('bz-l').value||d,betrag:b,art:$('bz-a').value,posten:p,kunde:feld(o.text,'Name'),von:verkaeufer(),ust:A.umsatzsteuer||''}})})))say('Beleg '+NR(nr)+' ist gespeichert. Gib ihn dem Käufer.');$('bzd').close()};
// Automatik: Aus einer bezahlten Bestellung wird von selbst ein Beleg, sobald der Verkäufer eingetragen ist
const zahlart=t=>{const z=feld(t,'Zahlung');return /^Bar/.test(z)?'Bar':z||'Online'},verkaeuferDa=()=>!fehlt().some(k=>['name','strasse','ort','umsatzsteuer'].includes(k)),geht=o=>verkaeuferDa()&&!widerruf(o)&&o.art!=='ausgabe'&&posten(o.text).length>0&&!!summe(o.text);
const auto=(o,tag)=>db.runTransaction(async t=>{const r=db.doc('orders/'+o.id),s=await t.get(r);if(!s.exists||s.data().beleg)return;const[n,z]=await nummer(t);z();t.update(r,{paid:true,paidAt:tag,beleg:{nr:n,datum:tag,lieferung:tag,betrag:summe(o.text),art:zahlart(o.text),posten:posten(o.text),kunde:feld(o.text,'Name'),von:verkaeufer(),ust:A.umsatzsteuer||''}})});
const geldDa=o=>run(()=>geht(o)?auto(o,iso(new Date())):db.doc('orders/'+o.id).update({paid:true,paidAt:iso(new Date())}));
// Ältere bezahlte Bestellungen bekommen ihren Beleg nachträglich, eine nach der anderen
let laeuft=false;const nachholen=async()=>{if(laeuft)return;laeuft=true;try{for(const o of orders.filter(o=>o.paid&&!o.beleg&&o.paidAt&&geht(o)).sort((a,b)=>a.paidAt<b.paidAt?-1:1))await auto(o,o.paidAt)}catch{}finally{laeuft=false}};
const stornieren=o=>run(()=>db.runTransaction(async t=>{const r=db.doc('orders/'+o.id),s=await t.get(r),b=s.data().beleg;if(!b||b.storno)throw{vx:'Dieser Beleg ist schon storniert.'};const[n,z]=await nummer(t);z();t.update(r,{beleg:{...b,storno:{nr:n,datum:iso(new Date())}}})}),'Storniert. Gib dem Käufer das Geld zurück und schick ihm den Storno-Beleg.');
// ---- E-Mails
const bestaetigung=o=>{const B=vxBelehrung(A),u=x=>new URL(x,location.href.split(/[?#]/)[0]).href,bar=/Zahlung: Bar/.test(o.text);
 mail(feld(o.text,'E-Mail'),'VORTEX '+(bar?'Reservierung ':'Bestellung ')+feld(o.text,'Bestellnummer'),'Hallo '+feld(o.text,'Name')+',\n\n'+(bar?'danke für deine Reservierung! Sie verpflichtet dich zu nichts. Schreib mir, wann und wo wir uns treffen können.':'danke für deine Bestellung! Hiermit bestätigen wir sie.')+'\n\n'+o.text+'\n\nAlle Preise sind Endpreise. '+A.umsatzsteuer+'.\n'+(bar?'':'Lieferzeit nach Zahlungseingang: '+A.lieferzeit+'\n')+'\nVERKÄUFER\n'+verkaeufer()+'\n\nGESETZLICHE GEWÄHRLEISTUNG\nFür neue Waren gelten zwei Jahre ab Übergabe. EU-Label dazu: '+u('img/gewaehrleistung.png')+'\nEinkaufsbedingungen: '+u('agb.html')+(bar?'':'\n\nWIDERRUFSRECHT\n'+B.recht.join('\n\n')+'\n\nFOLGEN DES WIDERRUFS\n'+B.folgen.join('\n\n')+'\n\nMUSTER-WIDERRUFSFORMULAR\n'+B.formular)+'\n\nVORTEX')};
const eingang=o=>mail(feld(o.text,'E-Mail'),'VORTEX: Dein Widerruf ist eingegangen','Hallo '+feld(o.text,'Name')+',\n\nhiermit bestätigen wir, dass wir deinen Widerruf erhalten haben:\n\n'+o.text+'\n\nSchick die Ware bitte innerhalb von 14 Tagen zurück an:\n'+verkaeufer()+'\n\nDas Geld bekommst du spätestens 14 Tage nach Eingang deines Widerrufs zurück. Wir dürfen damit warten, bis die Ware da ist oder du zeigst, dass du sie abgeschickt hast.\n\nVORTEX');
// ---- Karten bei den Bestellungen
const bestellungen=()=>{const l=orders.filter(o=>o.art!=='ausgabe').sort((a,b)=>a.done-b.done||(a.sent<b.sent?1:-1));
 const karte=o=>{const w=widerruf(o),b=o.beleg;return card([el('h3','',w?'Widerruf':o.done?'Erledigt':'Offen'),el('span','r',w?(o.done?'Erledigt':'Bitte heute bestätigen'):b?.storno?'Storniert':o.paid?'Bezahlt':'Noch nicht bezahlt'),el('p','',o.text+(b?'\nBeleg: '+NR(b.nr)+(b.storno?', Storno: '+NR(b.storno.nr):''):''))],[
 ...(w?[btn('Eingang bestätigen',()=>eingang(o),'go')]:[btn('Bestätigung schicken',()=>bestaetigung(o)),
 ...(b?[btn('Beleg ansehen',()=>zeigen(o)),b.storno?btn('Storno-Beleg ansehen',()=>zeigen(o,true)):sure('Stornieren',()=>stornieren(o),'Geld zurückgeben?')]:o.paid?[btn('Beleg erstellen',()=>bezahlt(o),'go'),btn('Doch nicht bezahlt',()=>run(()=>db.doc('orders/'+o.id).update({paid:false})))]:[btn('Geld ist da',()=>geldDa(o),'go')])]),
 btn(o.done?'Wieder öffnen':'Erledigt',()=>run(()=>db.doc('orders/'+o.id).update({done:!o.done}))),
 ...(b?[]:[sure('Löschen',()=>run(()=>db.doc('orders/'+o.id).delete(),'Gelöscht.'))])])},auf=l.filter(o=>!o.done),weg=l.filter(o=>o.done);
 // Erledigte verschwinden aus der Liste und bleiben eingeklappt darunter, weil Belege aufgehoben werden müssen
 const alt=$('ord').querySelector('details')?.open,d=el('details','m');d.open=!!alt;d.append(el('summary','','Erledigte ('+weg.length+')'),...weg.map(karte));
 $('ord').replaceChildren(...(auf.length?auf.map(karte):[el('p','e','Keine offenen Bestellungen.')]),...(weg.length?[d]:[]))};
// ---- Schal-Zähler: zählt bezahlte Schals im laufenden Jahr, stornierte nicht
const ZIEL=3333,GEWINN=3;let preis=10;
const schals=o=>posten(o.text).reduce((a,z)=>{const m=z.match(/^(\d+) × .*schal/i);return a+(m?+m[1]:0)},0);
const zaehler=()=>{const j=String(new Date().getFullYear()),l=orders.filter(o=>o.art!=='ausgabe'&&!widerruf(o)&&(o.paid||o.beleg)&&!o.beleg?.storno&&(o.beleg?.datum||o.paidAt||o.sent||'').startsWith(j)),n=l.reduce((a,o)=>a+schals(o),0),g=n*GEWINN,geld=f=>l.filter(f).reduce((a,o)=>a+(o.beleg?.betrag||summe(o.text)||0),0),ein=geld(()=>true),bar=geld(o=>(o.beleg?.art||zahlart(o.text))==='Bar'),t=x=>x.toLocaleString('de-AT').replace(/\s/g,'.');
 $('sz-j').textContent='Verkauft im Jahr '+j;$('sz-n').textContent=t(n)+' / '+t(ZIEL);$('sz-b').value=Math.min(n,ZIEL);$('sz-g').textContent='Gewinn: '+t(g)+' € ('+GEWINN+' € pro Schal)';
 const w=[];if(n>=ZIEL)w.push('STEUER-WARNUNG: '+t(ZIEL)+' Schals sind erreicht. Verkauf erst weiter, wenn der Verkäufer mit dem Finanzamt gesprochen hat.');
 if(ein>50000)w.push('Bei 55.000 € Umsatz endet die Umsatzsteuerbefreiung. Sofort mit dem Finanzamt reden.');
 if(ein>15000&&bar>7500)w.push('Der Verkäufer braucht jetzt eine Registrierkasse.');
 if(g>6613.2)w.push('Der Gewinn ist über 6.613,20 €. Der Verkäufer muss sich bei der Sozialversicherung (SVS) melden.');
 if(g>730)w.push('Der Gewinn ist über 730 €. Hat der Verkäufer auch einen Job, muss er eine Steuererklärung machen.');
 $('sz-w').hidden=!w.length;$('sz-w').textContent=w.join('\n\n')};
db.doc('products/schal').onSnapshot(d=>{const p=d.exists?d.data():{};if(typeof p.p==='number'&&p.p>0)preis=p.p},()=>{});
$('sz-p').replaceWith(Object.assign(sure('1 Schal bar verkauft',()=>{const d=iso(new Date()),e=eur(preis);return run(()=>db.doc('orders/'+crypto.randomUUID()).set({text:'Bestellung bei VORTEX\n1 × Fanschal „Einebeissen“: '+e+'\nGesamt: '+e+'\nZahlung: Bar bei Übergabe',sent:d,done:true,paid:true,paidAt:d}),'1 Schal dazugezählt.')},'Wirklich dazuzählen?'),{id:'sz-p',className:'go'}));
// ---- Shop öffnen geht erst, wenn alle Pflichtangaben in angaben.js stehen
const bereit=()=>!fehlt().length;
H.neu();zaehler();
return{bereit,fehlt:()=>fehlt().length,draw:a=>{orders=a;bestellungen();zaehler();nachholen()}}};
