// Shop: Produkte, Warenkorb, Bestellung. Preise und Größen stehen weiter unten bei „const D“, in ersteller.js noch einmal.
// Nachrichten an den Gründer: mit config.js (eigene Website) automatisch, sonst über die Mail-App
window.vx={to:window.VORTEX?.mail||'ghost4ops8@gmail.com',auto:!!window.VORTEX?.auto,base:!!window.VORTEX?.firebase?.apiKey,
show(){for(const e of document.querySelectorAll('.to'))e.textContent=this.to;for(const e of document.querySelectorAll('.viaauto'))e.hidden=!this.auto;if(this.base)for(const e of document.querySelectorAll('.viaauto'))e.textContent='Deine Angaben werden in der Datenbank des Clubs bei Google Firebase gespeichert. Nur der Gründer, der Verkäufer und Manager des Clubs können sie lesen.'},
miss(list,msg){for(const[i,n]of list){const e=document.getElementById(i),bad=!e.value.trim()||!e.validity.valid;if(bad){msg.textContent=e.value.trim()?n+' ist nicht richtig ausgefüllt.':'Bitte fülle noch aus: '+n+'.';e.focus();return true}}return false},
async send(sub,text,from,btn,msg,rec){
 if(!this.auto){const q=encodeURIComponent,box=(t,h)=>{const a=document.createElement('a');a.className='btn';a.style.margin='0 8px 8px 0';a.textContent=t;a.href=h;a.target='_blank';a.rel='noopener';return a},cp=(t,v)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.style.cssText='margin:0 8px 8px 0;background:#0a130e';b.textContent=t;b.onclick=async()=>{try{await navigator.clipboard.writeText(v);b.textContent='Kopiert'}catch{b.textContent='Kopieren blockiert'}setTimeout(()=>b.textContent=t,2000)};return b},p=t=>{const e=document.createElement('span');e.style.cssText='display:block;margin:6px 0 10px';e.textContent=t;return e};
 msg.replaceChildren(p('Fast fertig! Womit möchtest du die Nachricht schicken?'),box('Gmail','https://mail.google.com/mail/?view=cm&fs=1&to='+q(this.to)+'&su='+q(sub)+'&body='+q(text)),box('Andere Mail-App','mailto:'+q(this.to)+'?subject='+q(sub)+'&body='+q(text)),p('Öffnet sich nichts? Kopiere beides und schreib selbst eine E-Mail:'),cp('Adresse kopieren',this.to),cp('Nachricht kopieren',text),p('Deine Nachricht ist erst verschickt, wenn du in der E-Mail auf Senden tippst.'));msg.scrollIntoView({block:'center'});return}
 btn.disabled=true;msg.textContent='Wird gesendet …';let saved=false;
 if(this.base)try{const db=await window.claude.use('db');await Promise.race([db.doc(rec.c+'/'+crypto.randomUUID()).set(rec.d),new Promise((_,n)=>setTimeout(n,12000))]);saved=true;window.vxGlocke?.('p')}catch{}
 if(!saved){btn.disabled=false;const alt=this.auto;this.auto=false;this.send(sub,text,from,btn,msg,rec);this.auto=alt;msg.firstChild.textContent='Die Datenbank ist gerade nicht erreichbar. Schick deine Nachricht bitte per E-Mail:';return false}
 msg.textContent='Danke! Deine Nachricht ist beim Gründer angekommen.';
 setTimeout(()=>btn.disabled=false,4000);return saved}};
vx.show();
(async()=>{const ok=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s),db=await window.claude?.use?.('db');if(!db)return;
 db.doc('settings/contact').onSnapshot(s=>{const m=s.exists&&s.data().mail;if(ok(m||'')){vx.to=m;vx.show()}},()=>{});})();
{
// Preise und Größen hier ändern
const D=[
{id:'schal',n:'Premium-Fanschal „Einebeissen“',t:'Bedruckter Schal im Seidenschal-Stil mit „EINEBEISSEN“, Totenkopf in der Mitte und weißen Fransen, 115 × 14 cm. Glatter Polyester-Stoff, keine echte Seide. Das Bild zeigt den Entwurf.',p:10,img:'schal-einebeissen.jpg'},
{id:'sturmhaube',n:'Sturmhaube „Einebeissen“',t:'Grün, vorne zweimal mit Totenkopf und „EINEBEISSEN“ bedruckt. Dehnbar, eine Größe für alle. Das Bild zeigt den Entwurf.',p:8,img:'sturmhaube.jpg'},
{id:'fahne',n:'Fahne „Einebeissen“ mit Stange, 110 × 70 cm',t:'Schwenkfahne mit Totenkopf und „EINEBEISSEN“. Die Stange ist dabei: 1 m lang, 2 cm dick, aus weißem Kunststoff. Das Bild zeigt den Entwurf.',p:11,img:'fahne-stange.jpg'},
{id:'sticker',n:'Sticker „Einebeissen“',t:'Papiersticker mit Totenkopf und „EINEBEISSEN“. 5 × 5 cm für 0,50 € oder 10 × 10 cm für 1 €. Preis pro Stück.',p:.5,s:['5 × 5 cm','10 × 10 cm'],sp:{'10 × 10 cm':1},img:'sticker-10x10.jpg'},
{id:'anhaenger',n:'Schlüsselanhänger „Einebeissen“',t:'3D-gedruckt in Grün, Schwarz und Weiß mit Totenkopf und „EINEBEISSEN“, 5 × 5 cm, 4 mm dick, mit Öse. Das Bild zeigt den Entwurf.',p:1,img:'anhaenger-frei.jpg'},
{id:'stl',n:'3D-Datei „Einebeissen“ (Download)',t:'Schlüsselanhänger zum Selberdrucken, 5 × 5 cm. Ein Teil, kein Kleben. Mit STL-Datei, 3MF-Datei in drei Farben, Anleitung und Bild. Nur für dich privat, nicht zum Weiterverkaufen.',p:.5,img:'anhaenger-frei-stl.jpg'}];
// Früher gespeicherte Sticker mit dem alten Text (mit Rapid-Logo) bekommen das neue Design und den neuen Preis
// Die 3D-Datei wurde einmal aus Versehen gelöscht (at 0), dieser alte Eintrag zählt nicht mehr
const alt=(g,p)=>g?.del&&p.id==='stl'&&!g.at?null:g&&!g.del&&p.id==='sticker'&&/Logo des SK Rapid/.test(g.t||'')?{...g,n:p.n,t:p.t,p:p.p,s:p.s,sp:p.sp,img:p.img,bg:''}:g&&p.sp&&g.p===p.p?{...g,sp:p.sp}:g;
const $=i=>document.getElementById(i),eur=x=>x.toFixed(2).replace('.',',')+' €';
const logo=(x,y,w,h=w/1.2)=>`<image href="img/design.jpg" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const art={
sticker:`<g transform="rotate(-9 200 150)">${logo(66,34,216)}</g><g transform="rotate(7 200 150)">${logo(118,84,232)}</g>`};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pic=p=>/^\/_blob\/[\w-]+$|^data:image\/jpeg;base64,[\w+/=]+$/.test(p.img||'')?p.img:p.img&&/^[\w.-]+$/.test(p.img)?'img/'+p.img:'';
// Nur echte Stripe-Zahlungslinks werden zu einem Kaufknopf
// Online bezahlen nur, wenn der Gründer es im Ersteller eingeschaltet hat, sonst bar bei Übergabe
let online=false;
const link=p=>online&&/^https:\/\/buy\.stripe\.com\/\w+$/.test(p.pay||'')?p.pay:'';
const thumb=p=>pic(p)?`<img src="${pic(p)}" alt="${esc(p.n)}">`:art[p.id]?`<svg viewBox="0 0 400 300" aria-hidden="true">${art[p.id]}</svg>`:'<img src="img/design.jpg" alt="Einebeissen-Motiv">';
let dateiArt='zip',dateiMB=.4;
// Der Text passt sich an: Gibt es nur eine 3MF- oder STL-Datei, steht auch nur die da
const ptext=p=>p.id==='stl'&&dateiArt!=='zip'?p.t.replace('Mit STL-Datei, 3MF-Datei in drei Farben, Anleitung und Bild.',dateiArt==='3mf'?'Du bekommst eine 3MF-Datei.':'Du bekommst eine STL-Datei.'):p.t;
let preisBereit=false,P=D,owner=false,sdb=null,edit=null;
// Feste Artikelnummer, bleibt auch gleich, wenn Name oder Preis geändert werden
const artnr=p=>({schal:'VX-001',sturmhaube:'VX-005',fahne:'VX-006',sticker:'VX-002',anhaenger:'VX-003',stl:'VX-004'})[p.id]||'VX-'+p.id.replace(/[^a-z0-9]/gi,'').slice(0,5).toUpperCase();
// Hersteller, Material und Warnhinweise direkt beim Angebot (EU-Produktsicherheitsverordnung)
if(window.ANGABEN.erlaubnis)document.getElementById('hint').append(' '+window.ERLAUBNIS_SATZ(window.ANGABEN.erlaubnis));
const info=p=>{const A=window.ANGABEN,z=p.id==='schal'?[['Material',A.material],['Hersteller',A.hersteller],['Sicherheit',A.sicherheit]]:p.id==='sturmhaube'?[['Material',A.materialSturmhaube],['Hersteller',A.hersteller],['Sicherheit',A.sicherheitSturmhaube],['Wichtig',A.hinweisSturmhaube]]:p.id==='fahne'?[['Material',A.materialFahne],['Stange',A.stange],['Hersteller der Fahne',A.hersteller],['Sicherheit',A.sicherheitFahne]]:p.id==='sticker'?[['Hersteller',A.herstellerSticker],['Sicherheit',A.sicherheitSticker]]:p.id==='anhaenger'?[['Material',A.materialAnhaenger],['Hersteller',A.herstellerAnhaenger],['Sicherheit',A.sicherheitAnhaenger]]:p.id==='stl'?[['Format',({'3mf':'3MF-Datei','stl':'STL-Datei'}[dateiArt]||'ZIP mit STL und 3MF')+', ungefähr '+String(dateiMB).replace('.',',')+' MB, für jedes übliche 3D-Druck-Programm. 3D-Drucker und Filament in Grün, Schwarz und Weiß brauchst du selbst'],['Lieferung','Download-Link, sobald das Geld da ist']]:[];z.unshift(['Artikelnummer',artnr(p)]);return `<p class="eg">${z.map(([t,v])=>`<b>${t}:</b> ${esc(v)}`).join('<br>')}</p>`};
const list=()=>{const was={};for(const e of document.querySelectorAll('#list select'))was[e.id]=e.value;
// Die 3D-Datei steht direkt unter dem Preis vom Schlüsselanhänger. Gibt es den nicht, bekommt sie ein eigenes Feld
const da=P.find(p=>p.id==='stl'),bei=da&&P.some(p=>p.id==='anhaenger'),datei=()=>`<div class="row" style="margin-top:6px"><b>Datei ${eur(da.p)}</b><button class="btn" data-add="stl" aria-label="Datei in den Warenkorb">In den Warenkorb</button></div><p class="eg" style="margin-top:10px"><b>Zur Datei:</b> ${esc(ptext(da))}</p>${info(da)}`;
$('list').innerHTML=P.filter(p=>!(bei&&p.id==='stl')).map(p=>`<article><div class="shot" style="background:${/^#\w{6}$/.test(p.bg)?p.bg:'#0a130e'}">${thumb(p)}</div><h3>${esc(p.n)}</h3><p>${esc(ptext(p))}</p>${info(p)}<div class="row"><b>${eur(p.p)}</b>${p.s?.length?`<select id="size-${esc(p.id)}" aria-label="Größe">${p.s.map(s=>`<option>${esc(s)}</option>`).join('')}</select>`:''}${p.id!=='stl'&&link(p)?`<a class="btn" href="${link(p)}" target="_blank" rel="noopener">Jetzt kaufen</a>`:`<button class="btn" data-add="${esc(p.id)}">In den Warenkorb</button>`}</div>${bei&&p.id==='anhaenger'?datei():''}</article>`).join('')||'<p>Im Moment gibt es kein Merch.</p>';
for(const k in was)if($(k)&&[...$(k).options].some(o=>o.value===was[k]))$(k).value=was[k];if(preisBereit)preise();
const nurStripe=P.length>0&&P.every(link);$('korb').hidden=nurStripe;document.querySelector('nav a[href="#korb"]').hidden=nurStripe;
$('hint').hidden=!P.length};
list();
preisBereit=true;let cart={};
// Manche Größen haben einen eigenen Preis (sp), sonst gilt der normale
const preis=(p,s)=>typeof p.sp?.[s]==='number'?p.sp[s]:p.p,preise=()=>{for(const p of P)if(p.sp&&$('size-'+p.id))$('size-'+p.id).closest('.row').querySelector('b').textContent=eur(preis(p,$('size-'+p.id).value))};
$('list').addEventListener('change',preise);preise();
const lines=()=>Object.entries(cart).map(([k,q])=>{const[id,s]=k.split('|'),p=P.find(x=>x.id===id&&!link(x));return p&&{k,q,p,e:preis(p,s),name:p.n+(s?', Größe '+s:'')+' ('+artnr(p)+')'}}).filter(Boolean);
let pay={n:'',i:'',v:0},nr='',tok='',dateiDa=false;
// Die 3D-Datei ist ein Download: Der geheime Link in der Bestellung geht erst, wenn das Geld da ist
const mitDatei=()=>lines().some(x=>x.p.id==='stl'),nurDatei=()=>lines().length>0&&lines().every(x=>x.p.id==='stl'),dlink=t=>new URL('download.html#'+t,location.href.split(/[?#]/)[0]).href;
const versand=()=>nurDatei()?0:typeof pay?.s==='number'&&lines().every(x=>x.p.id==='sticker'||x.p.id==='stl')?pay.s:pay?.v||0;
const neu=()=>{tok=crypto.randomUUID();nr='V-'+[...crypto.getRandomValues(new Uint8Array(5))].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')};neu();
const total=()=>lines().reduce((a,x)=>a+x.q*x.e,0)+(pay&&lines().length?versand():0);
const text=()=>{const l=lines(),sum=l.reduce((a,x)=>a+x.q*x.e,0);return l.length?'Bestellung bei VORTEX\nBestellnummer: '+nr+'\n'+l.map(x=>`${x.q} × ${x.name}: ${eur(x.q*x.e)}`).join('\n')+(!online?`\nGesamt: ${eur(sum)}\nZahlung: Bar bei Übergabe`:pay?`\nVersand: ${eur(versand())}\nGesamt: ${eur(total())}${pay.n||pay.i?"\nZahlung: "+[pay.n&&"PayPal",pay.i&&"Überweisung"].filter(Boolean).join(" oder "):""}`:`\nSumme: ${eur(sum)} (ohne Versand)`)+($('who').value.trim()?'\nName: '+$('who').value.trim():'')+($('mail').value.trim()?'\nE-Mail: '+$('mail').value.trim():'')+(online&&!nurDatei()&&$('adr').value.trim()?'\nLieferadresse: '+$('adr').value.trim().replace(/\s*\n\s*/g,', '):'')+($('note').value.trim()?'\nNachricht: '+$('note').value.trim().replace(/download\.html/gi,'').replace(/\s*\n\s*/g,', '):'')+(mitDatei()?'\nZugestimmt: 3D-Datei sofort nach der Zahlung, das Widerrufsrecht dafür erlischt mit der Freischaltung.\nDownload, sobald das Geld da ist: '+dlink(tok):''):'Leg zuerst etwas in den Warenkorb.'};
const save=()=>window.claude?.hot?.snapshot?.(()=>({cart,who:$('who').value,mail:$('mail').value,adr:$('adr').value,note:$('note').value,size:$('size-shirt')?.value}));
const show=()=>{const l=lines().map(x=>({...x,h:esc(x.name),k:esc(x.k)}));$('items').innerHTML=l.map(x=>`<div class="li"><span>${x.h}<br>${eur(x.q*x.e)}</span><span class="q"><button data-k="${x.k}" data-d="-1" aria-label="${x.h} weniger">−</button><span>${x.q}</span><button data-k="${x.k}" data-d="1" aria-label="${x.h} mehr">+</button></span></div>`).join('')||'<p>Noch leer. Such dir oben etwas aus.</p>';$('tot').textContent=eur(total());for(const e of['adr','adr-l'])$(e).style.display=online&&!nurDatei()?'':'none';$('okd-l').style.display=mitDatei()?'flex':'none';$('ok-l').style.display=online?'flex':'none';$('vk').textContent=nurDatei()?'Kein Versand, du bekommst die Datei als Download.':!online?'Bar bei Übergabe, ohne Versand.':(pay&&l.length?(versand()?'Inklusive '+eur(versand())+' Versand.':'Versand ist kostenlos.'):'Versandkosten kommen noch dazu.')+' Lieferung nur innerhalb Österreichs.';$('send').textContent=!online?'Unverbindlich reservieren':'Zahlungspflichtig bestellen';$('zahl').textContent=!online?'Bezahlung: bar bei Übergabe, ohne Versand.':'Nur Lieferung, keine Abholung. Bezahlung: '+[pay?.n&&'PayPal',pay?.i&&'Überweisung',P.some(link)&&'Karte und mehr über Stripe'].filter(Boolean).join(', ')+'. Versand: '+(pay?eur(pay.v)+(typeof pay.s==='number'?', nur Sticker '+eur(pay.s):''):'wird noch eingetragen')+'.';$('ph').textContent=!online?'Der Gründer schreibt dir eine E-Mail und macht mit dir einen Treffpunkt aus. Du bezahlst bar, wenn du die Sachen bekommst.':pay?.n||pay?.i?'Nach dem Bestellen bezahlst du '+(pay.n&&pay.i?'mit PayPal oder per Überweisung.':pay.n?'mit PayPal.':'per Überweisung.'):'Bezahlt wird nicht hier, der Gründer meldet sich bei dir.';$('cnt').textContent=l.reduce((a,x)=>a+x.q,0);$('out').textContent=text();save()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.add){const s=$('size-'+b.dataset.add),k=b.dataset.add+(s?'|'+s.value:'');cart[k]=k==='stl'?1:(cart[k]||0)+1;b.textContent='Hinzugefügt';setTimeout(()=>b.textContent='In den Warenkorb',1200);show()}else if(b.dataset.k){const k=b.dataset.k;cart[k]+=+b.dataset.d;if(cart[k]<1)delete cart[k];if(k==='stl'&&cart[k]>1)cart[k]=1;show()}});
document.addEventListener('input',show);
const okay=()=>{if(!lines().length){$('smsg').textContent='Dein Warenkorb ist leer. Leg oben zuerst etwas hinein.';return false}if(online&&!(pay?.n||pay?.i)){$('smsg').textContent='Bestellen geht gerade nicht, weil die Bezahlung noch nicht eingerichtet ist.';return false}if(vx.miss([['who','Name'],['mail','Deine E-Mail'],...(online&&!nurDatei()?[['adr','Lieferadresse']]:[])],$('smsg')))return false;if(online&&!$('ok-c').checked){$('smsg').textContent='Bitte setz noch den Haken bei den Einkaufsbedingungen.';$('ok-c').focus();return false}if(mitDatei()&&!$('okd-c').checked){$('smsg').textContent='Bitte setz noch den Haken bei der 3D-Datei.';$('okd-c').focus();return false}return true};
// Offene Zahlung merken, falls der Käufer von PayPal zurückkommt
const PK='vortex-zahlung',box=o=>{if(!o?.name&&!o?.iban)o=null;$('pay').hidden=!o;if(!o)return;$('pay-t').textContent='Bestellung '+o.nr;$('pay-p').textContent='Bitte bezahle jetzt '+eur(o.sum)+' und gib die Bestellnummer '+o.nr+' an. '+(o.nurD?'':'Verschickt wird, sobald das Geld da ist. ')+(o.tok?'Dein Download geht auf, sobald das Geld da ist.':'');$('pay-d').hidden=!o.tok;if(o.tok)$('pay-d').href=dlink(o.tok);$('pay-a').style.display=o.name?'':'none';if(o.name){$('pay-a').textContent='Mit PayPal bezahlen: '+eur(o.sum);$('pay-a').href='https://www.paypal.com/paypalme/'+encodeURIComponent(o.name)+'/'+o.sum.toFixed(2)+'EUR'}
 $('pay-b').hidden=!o.iban;if(o.iban){$('b-n').textContent=o.inh;$('b-i').textContent=o.iban.replace(/(.{4})(?=.)/g,'$1 ');$('b-s').textContent=eur(o.sum);$('b-z').textContent=o.nr;
  // Zahlungscode nach EPC-Standard, den Bank-Apps lesen können
  try{qrcode.stringToBytes=t=>[...new TextEncoder().encode(t)];const q=qrcode(0,'M');q.addData(['BCD','002','1','SCT','',o.inh,o.iban,'EUR'+o.sum.toFixed(2),'','',o.nr].join('\n'),'Byte');q.make();$('b-q').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});$('b-q').hidden=false}catch{$('b-q').hidden=true}
  for(const[b,v,t]of[['b-c1',o.iban,'IBAN kopieren'],['b-c2',o.nr,'Bestellnummer kopieren']])$(b).onclick=async()=>{try{await navigator.clipboard.writeText(v);$(b).textContent='Kopiert'}catch{$(b).textContent='Bitte von Hand kopieren'}setTimeout(()=>$(b).textContent=t,2000)}}};
const merk=o=>{try{o?localStorage.setItem(PK,JSON.stringify(o)):localStorage.removeItem(PK)}catch{}box(o)};
// Empfangsbestätigung sofort nach dem Absenden (§ 10 ECG)
let beleg='';const empfang=t=>{const d=new Date(),z=n=>String(n).padStart(2,'0');$('emp-t').textContent=online?'Deine Bestellung ist eingegangen':'Deine Reservierung ist eingegangen';beleg=$('emp-t').textContent+' am '+z(d.getDate())+'.'+z(d.getMonth()+1)+'.'+d.getFullYear()+' um '+z(d.getHours())+':'+z(d.getMinutes())+' Uhr.\n\n'+t;$('emp-p').textContent=beleg+'\n\nDu bekommst noch eine E-Mail vom Verkäufer.';$('emp').hidden=false;$('smsg').textContent='';if(!online)$('emp').scrollIntoView({block:'center'})};
$('emp-s').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([beleg],{type:'text/plain;charset=utf-8'}));a.href=u;a.download='VORTEX_Bestellung.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
$('pay-x').onclick=()=>merk(null);
$('send').addEventListener('click',async()=>{if($('send').disabled||!okay())return;const o=online&&(pay?.n||pay?.i)&&{nr,sum:total(),name:pay.n,iban:pay.i,inh:pay.h,tok:mitDatei()?tok:'',nurD:nurDatei()},t=text(),dl=mitDatei()?dlink(tok):'';
 if(await vx.send('VORTEX Bestellung',t,$('mail').value.trim(),$('send'),$('smsg'),{c:'orders',d:{text:t.slice(0,2000),sent:vxHeute(),done:false}})){empfang(t);$('emp-d').hidden=!dl;if(dl)$('emp-d').href=dl;cart={};$('ok-c').checked=$('okd-c').checked=false;neu();show();if(o){merk(o);$('pay').scrollIntoView({block:'center'})}}});
$('copy').addEventListener('click',async()=>{if(!okay())return;try{await navigator.clipboard.writeText(text());$('copy').textContent='Kopiert'}catch{getSelection().selectAllChildren($('out'));$('copy').textContent='Markiert, jetzt kopieren'}setTimeout(()=>$('copy').textContent='Text kopieren',2500)});
const start=d=>{cart=d?.cart||{};$('who').value=d?.who||'';$('note').value=d?.note||'';$('mail').value=d?.mail||'';$('adr').value=d?.adr||'';if(d?.size&&$('size-shirt'))$('size-shirt').value=d.size;show()};

document.body.classList.add('zu');
(async()=>{sdb=await window.claude?.use?.('db');if(!sdb)return;
 // Offen ist der Shop nur, wenn der Gründer ihn im Ersteller geöffnet hat
 const boss=(await(await window.claude.use('user'))?.isOwner?.())??false;if(boss)window.vxLogoProbe?.();
 sdb.doc('settings/shop').onSnapshot(d=>{const offen=d.exists&&d.data().offen===true&&!window.ANGABEN_FEHLT().length;document.body.classList.toggle('zu',!offen&&!boss);$('vorschau').hidden=offen||!boss},()=>{});
 sdb.doc('settings/pay').onSnapshot(d=>{const p=d.exists?d.data():{};const n=/^[A-Za-z0-9]{1,20}$/.test(p.paypal||'')?p.paypal:'',i=/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(p.iban||'')&&p.inhaber?p.iban:'';online=p.online===true;pay=!online?{n:'',i:'',v:0}:typeof p.versand==='number'&&p.versand>=0&&(n||i||p.versand)?{n,i,h:p.inhaber||'',v:p.versand,s:p.versandS}:null;if(!online)merk(null);else try{const o=JSON.parse(localStorage.getItem(PK));if(o&&typeof o.sum==='number')box(o)}catch{}list();show()},()=>{});
 // Die 3D-Datei gibt es erst zu kaufen, wenn der Gründer sie hochgeladen hat
 let alleP=D;const filtern=()=>{P=alleP.filter(p=>p.id!=='stl'||dateiDa);list();show()};filtern();
 sdb.doc('settings/datei').onSnapshot(d=>{dateiDa=d.exists&&d.data().da===true;const x=d.exists?d.data():{};dateiArt=['3mf','stl'].includes(x.art)?x.art:'zip';dateiMB=x.mb>0?x.mb:.4;filtern()},()=>{});
 sdb.collection('products').onSnapshot(s=>{const m=new Map(s.docs.map(d=>[d.id,{...d.data(),id:d.id}])),ok=p=>!p.del&&typeof p.n==='string'&&typeof p.p==='number';
  P=[...D.map(p=>alt(m.get(p.id),p)||p),...[...m.values()].filter(p=>!D.some(x=>x.id===p.id)).sort((a,b)=>a.at-b.at)].filter(ok);alleP=P;filtern()},()=>{});})();
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
