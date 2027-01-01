// Verbindet die Seiten mit Firebase, sobald config.js ausgefüllt ist
// Ältere Handys und In-App-Browser kennen randomUUID nicht
if(!crypto.randomUUID)crypto.randomUUID=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-')};
// Datum immer als JJJJ-MM-TT, egal welche Sprache das Handy hat
window.vxHeute=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
(()=>{const c=window.VORTEX;if(!c?.firebase?.apiKey)return;
const load=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/firebase-'+n+'-compat.js';s.onload=ok;s.onerror=no;document.head.append(s)});
// Das Firebase-Programm wird erst geladen, wenn es gebraucht wird. So öffnet sich die Startseite schneller.
let lauf=null,eigen=null;const auth=()=>eigen?eigen.auth():firebase.auth(),fs=()=>eigen?eigen.firestore():firebase.firestore();
const wach=()=>new Promise(r=>{const u=auth().onAuthStateChanged(()=>{r();setTimeout(()=>u())})}),ready=()=>lauf??=(async()=>{for(const n of['app','auth','firestore'])await load(n);firebase.initializeApp(c.firebase);auth().languageCode='de';await wach();
 // Hat das Gerät schon einen Manager- oder Chef-Zugang, bekommt der Mitgliederbereich eine eigene Anmeldung daneben
 if(document.documentElement.dataset.bereich==='mitglied'&&/^geraet-/.test(auth().currentUser?.email||'')){eigen=firebase.initializeApp(c.firebase,'mitglied');auth().languageCode='de';await wach()}
 // Nach dem Klick auf den Bestätigungslink den neuen Stand holen
 const u=auth().currentUser;if(u&&!u.emailVerified)try{await u.reload();if(auth().currentUser.emailVerified)await auth().currentUser.getIdToken(true)}catch{}})().catch(e=>{lauf=null;throw e});
const geraet=()=>/^geraet-/.test(auth().currentUser?.email||''),meins=()=>fs().doc('zugang/'+auth().currentUser.uid);
const isOwner=async()=>{const u=auth().currentUser;return!!u&&u.emailVerified&&(u.email||'').toLowerCase()===c.gruender.toLowerCase()};
// 9 = Gründer, sonst die Sterne aus dem Team-Eintrag, 0 = keine Rechte
const stufe=async()=>{if(await isOwner())return 9;const u=auth().currentUser;if(!u)return 0;if(geraet())try{const d=await meins().get();return d.exists&&d.data().ok===true?+d.data().r||0:0}catch{return 0}if(!u.emailVerified)return 0;try{const d=await fs().doc('team/'+u.email.toLowerCase()).get();return d.exists?+d.data().r||0:0}catch{return 0}};
window.claude={use:async n=>{try{await ready()}catch{return null}return n==='db'?fs():n==='user'?{isOwner,stufe}:null}};
// Anmeldung für Gründer und Team. Ohne bestätigte E-Mail und Eintrag im Team geben die Regeln nichts frei.
window.vxLogin={gruender:c.gruender.toLowerCase(),get mail(){try{return auth().currentUser?.email||''}catch{return''}},
 async anmelden(m,p){await ready();await auth().signInWithEmailAndPassword(m,p);location.reload()},
 // Passwort prüfen, ohne die Seite neu zu laden
 async stimmt(m,p){await ready();await auth().signInWithEmailAndPassword(m,p)},
 async anlegen(m,p){await ready();const x=await auth().createUserWithEmailAndPassword(m,p);await x.user.sendEmailVerification()},
 async neu(m){await ready();await auth().sendPasswordResetEmail(m)},
 async token(){return auth().currentUser.getIdToken()},
 // Für den Mitgliederbereich
 get uid(){return auth().currentUser?.uid||''},
 async nochmalPruefen(pw){const u=auth().currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,pw))},
 async kontoWeg(){await auth().currentUser.delete()},
 async nochmal(){await auth().currentUser.sendEmailVerification()},
 async pruefen(){const u=auth().currentUser;if(!u)return false;await u.reload();if(!auth().currentUser.emailVerified)return false;await auth().currentUser.getIdToken(true);return true},
 async angemeldet(){await ready();return!!auth().currentUser},
 async offen(){await ready();const u=auth().currentUser;return!!u&&!u.emailVerified&&!geraet()}};
// Zugang nur mit Name und Code: Das Gerät bekommt ein eigenes, zufälliges Konto. Rechte gibt erst die Zustimmung des Gründers.
window.vxZugang={
 async ist(){await ready();return!!auth().currentUser&&geraet()},
 async anfragen(name,code,r){await ready();const h=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join(''),x=await auth().createUserWithEmailAndPassword('geraet-'+h(12)+'@'+c.firebase.projectId+'.firebaseapp.com',h(24));
  try{await meins().set({name,code,r,zahl:String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000),sent:vxHeute()})}catch(e){try{await x.user.delete()}catch{await auth().signOut()}throw e}},
 // f bekommt den Stand der Anfrage, oder null, wenn sie abgelehnt oder beendet wurde
 schauen(f,no){return meins().onSnapshot(d=>{if(d.exists)f(d.data());else if(!d.metadata.fromCache)f(null)},no)},
 async weg(){try{await meins().delete()}catch{}try{await auth().currentUser.delete()}catch{await auth().signOut()}}};
window.vxLogout=async()=>{await auth().signOut();location.reload()}})();
