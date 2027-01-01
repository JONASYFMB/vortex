// Mitgliedskarte als Bild und PDF, 85,6 x 54 mm, Vorder- und Rückseite
window.vxKarte=(()=>{
const RANK=['','Chef','Manager'];
const rang=r=>RANK[Math.max(1,Math.min(3,r||1))-1];
let bereit=null;
const laden=()=>bereit??=(async()=>{const im=new Image(),lo=new Image();im.src='img/skull.jpg';lo.src='img/design.jpg';await Promise.all([im.decode(),lo.decode(),document.fonts.load('40px Knewave'),document.fonts.load('30px Outfit'),document.fonts.load('600 30px Outfit')]);return{im,lo}})().catch(e=>{bereit=null;throw e});
const W=1712,H=1080,k=20; // 20 Pixel pro Millimeter
const neu=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
// Prüf-Adresse für den QR-Code: nur ein zufälliger Schlüssel, kein Name und keine E-Mail
const pruefLink=q=>new URL('pruefen.html',location.href.split(/[?#]/)[0]).href+'#'+q;
const qrLaden=async()=>{if(!window.qrcode)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/qrcode.js';s.onload=ok;s.onerror=no;document.head.append(s)})};
const bild=async({name,nr,since,boss,r:stern,q})=>{const{im,lo}=await laden(),v=neu(),x=v.getContext('2d');
 const gold=x.createLinearGradient(0,0,.5*W,H);[[0,'#f9e08a'],[.45,'#d4a017'],[.7,'#ffe9a3'],[1,'#b8860b']].forEach(([p,c])=>gold.addColorStop(p,c));
 const grund=x.createLinearGradient(0,0,.35*W,H);[[0,boss?'#1a211d':'#0f7a4c'],[.55,boss?'#0a0d0b':'#0b5a39'],[1,boss?'#050706':'#063c26']].forEach(([p,c])=>grund.addColorStop(p,c));x.fillStyle=grund;x.fillRect(0,0,W,H);
 // Strahlen wie beim Einebeissen-Motiv, ganz zart
 x.save();x.globalAlpha=boss?.035:.055;x.fillStyle='#fff';for(let i=0;i<9;i++){const a=Math.PI*(.62+i*.095),b=a+.085;x.beginPath();x.moveTo(.66*W,.42*H);x.lineTo(.66*W+2200*Math.cos(a),.42*H+2200*Math.sin(a));x.lineTo(.66*W+2200*Math.cos(b),.42*H+2200*Math.sin(b));x.fill()}x.restore();
 x.save();x.beginPath();x.moveTo(.53*W,0);x.lineTo(W,0);x.lineTo(W,H);x.lineTo(.44*W,H);x.clip();
 const bw=.56*W,s=Math.max(bw/im.width,H/im.height);x.drawImage(im,.44*W+(bw-im.width*s)/2,(H-im.height*s)*.3,im.width*s,im.height*s);
 const dunkel=x.createLinearGradient(0,.62*H,0,H);dunkel.addColorStop(0,'#06140d00');dunkel.addColorStop(1,'#06140dcc');x.fillStyle=dunkel;x.fillRect(.4*W,.6*H,.6*W,.4*H);x.restore();
 x.strokeStyle=boss?gold:'#a6e83a';x.lineWidth=boss?16:12;x.beginPath();x.moveTo(.53*W,-10);x.lineTo(.44*W,H+10);x.stroke();
 if(boss){x.lineWidth=22;x.strokeRect(11,11,W-22,H-22);
  // Krone
  x.fillStyle=gold;x.beginPath();[[5,29.5],[4.2,22.5],[8,25.6],[11,20.8],[14,25.6],[17.8,22.5],[17,29.5]].forEach(([a,b],i)=>i?x.lineTo(a*k,b*k):x.moveTo(a*k,b*k));x.closePath();x.fill()}
 // Mit QR-Code rückt oben alles zusammen und unten alles tiefer, damit er zwischen „Mitgliedsausweis“ und dem Namen Platz hat
 const mitQR=!!q&&!boss,[yV,yE,yM,yN,yR,yD]=mitQR?[9.6,14.6,18.2,39.6,45.2,49.4]:[11,17,21.6,36,42,46.4];
 x.fillStyle='#fff';x.font='160px Knewave';x.fillText('VORTEX',5*k,yV*k);x.fillStyle=boss?gold:'#a6e83a';x.font='76px Knewave';x.fillText('Einebeissen!',5*k,yE*k);
 if(!boss){x.fillStyle='#d5ebe0';x.font='600 34px Outfit';try{x.letterSpacing='5px'}catch{}x.fillText('MITGLIEDSAUSWEIS',5*k,yM*k);try{x.letterSpacing='0px'}catch{}}
 // Lange Namen erst umbrechen, dann verkleinern
 const max=(boss?35:33)*k,teile=name.trim().split(/\s+/);let z=[],g=88;
 for(;g>=30;g-=4){x.font=g+'px Knewave';z=[];for(const w of teile){const l=z.length&&z[z.length-1]+' '+w;if(l&&x.measureText(l).width<=max)z[z.length-1]=l;else z.push(w)}if(z.length<=(mitQR&&g>52?1:2)&&z.every(l=>x.measureText(l).width<=max))break}
 x.fillStyle='#fff';z.slice(0,3).forEach((l,i)=>x.fillText(l,5*k,yN*k-(Math.min(z.length,3)-1-i)*g*1.1,max));
 if(boss){x.fillStyle=gold;x.font='100px Knewave';x.fillText('BOSS',5*k,42.8*k);x.font='38px Outfit';x.fillStyle='#d5ebe0';x.fillText('Gründer von VORTEX',5*k,46.6*k)}
 else{const g=rang(stern);x.fillStyle='#a6e83a';x.font='72px Knewave';const n='Nr. '+(nr?String(nr).padStart(3,'0'):'folgt');x.fillText(n,5*k,yR*k);
  if(g){const a=5*k+x.measureText(n).width+34;x.font='600 40px Outfit';const b=x.measureText(g).width+48;x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(a,yR*k-53,b,62,31):x.rect(a,yR*k-53,b,62);x.fill();x.fillStyle='#0a130e';x.fillText(g,a+24,yR*k-8)}
  x.font='38px Outfit';x.fillStyle='#d5ebe0';x.fillText(since?'Dabei seit '+since.split('-').reverse().join('.'):'',5*k,yD*k)}
 if(mitQR)try{await qrLaden();const c=window.qrcode(0,'M');c.addData(pruefLink(q));c.make();const n=c.getModuleCount(),t=Math.floor(250/n),G=t*n,R=22,X=5*k,Y=19.7*k;x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(X,Y,G+2*R,G+2*R,20):x.rect(X,Y,G+2*R,G+2*R);x.fill();x.fillStyle='#0a130e';for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(c.isDark(a,b))x.fillRect(X+R+b*t,Y+R+a*t,t,t)}catch{}
 // Rückseite: nur das Logo, so groß wie möglich, ohne die Ränder mit den Ösen
 const r=neu(),y=r.getContext('2d'),o=boss?22:0,b=.94*lo.width,h=b*(H-2*o)/(W-2*o);y.drawImage(lo,.03*lo.width,.977*lo.height-h,b,h,o,o,W-2*o,H-2*o);if(boss){y.strokeStyle=gold;y.lineWidth=22;y.strokeRect(11,11,W-22,H-22)}
 return[v,r]};
const pdf=async o=>{if(!window.jspdf)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/jspdf.umd.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});const[v,r]=await bild(o);
 const d=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:[85.6,54]});d.setProperties({title:'VORTEX Mitgliedskarte'});
 d.addImage(v.toDataURL('image/jpeg',.9),'JPEG',0,0,85.6,54);d.addPage([85.6,54],'landscape');d.addImage(r.toDataURL('image/jpeg',.9),'JPEG',0,0,85.6,54);return d};
return{laden,bild,pdf,pruefLink,datei:'VORTEX_Karte.pdf',
 // Vorderseite als Bild speichern, klappt auch ohne Internet
 async sichern(o){const[v]=await bild(o),a=document.createElement('a');a.href=v.toDataURL('image/png');a.download='VORTEX_Karte.png';a.click()},
 // Karte als Bilder in ein Element setzen
 async zeigen(box,o){const c=await bild(o);box.replaceChildren(...c.map((x,i)=>{const m=new Image();m.src=x.toDataURL('image/jpeg',.88);m.alt=i?'Rückseite mit dem Einebeissen-Logo':'VORTEX Karte von '+o.name;m.style.cssText='display:block;width:100%;border-radius:4%/6.4%;margin-bottom:16px';return m}))}}})();
