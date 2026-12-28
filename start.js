// Verbindet die Seiten mit Firebase, sobald config.js ausgefüllt ist
// Ältere Handys und In-App-Browser kennen randomUUID nicht
if(!crypto.randomUUID)crypto.randomUUID=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-')};
// Datum immer als JJJJ-MM-TT, egal welche Sprache das Handy hat
window.vxHeute=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
(()=>{const c=window.VORTEX;if(!c?.firebase?.apiKey)return;
const load=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/firebase-'+n+'-compat.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const ready=(async()=>{for(const n of['app','auth','firestore'])await load(n);firebase.initializeApp(c.firebase);firebase.auth().languageCode='de';await new Promise(r=>{const u=firebase.auth().onAuthStateChanged(()=>{r();setTimeout(()=>u())})});
 // Nach dem Klick auf den Bestätigungslink den neuen Stand holen
 const u=firebase.auth().currentUser;if(u&&!u.emailVerified)try{await u.reload();if(firebase.auth().currentUser.emailVerified)await firebase.auth().currentUser.getIdToken(true)}catch{}})();
ready.catch(()=>{});
const isOwner=async()=>{const u=firebase.auth().currentUser;return!!u&&u.emailVerified&&(u.email||'').toLowerCase()===c.gruender.toLowerCase()};
// 9 = Gründer, sonst die Sterne aus dem Team-Eintrag, 0 = keine Rechte
const stufe=async()=>{if(await isOwner())return 9;const u=firebase.auth().currentUser;if(!u||!u.emailVerified)return 0;try{const d=await firebase.firestore().doc('team/'+u.email.toLowerCase()).get();return d.exists?+d.data().r||0:0}catch{return 0}};
window.claude={use:async n=>{try{await ready}catch{return null}return n==='db'?firebase.firestore():n==='user'?{isOwner,stufe}:null}};
// Anmeldung für Gründer und Team. Ohne bestätigte E-Mail und Eintrag im Team geben die Regeln nichts frei.
window.vxLogin={gruender:c.gruender.toLowerCase(),get mail(){try{return firebase.auth().currentUser?.email||''}catch{return''}},
 async anmelden(m,p){await ready;await firebase.auth().signInWithEmailAndPassword(m,p);location.reload()},
 // Passwort prüfen, ohne die Seite neu zu laden
 async stimmt(m,p){await ready;await firebase.auth().signInWithEmailAndPassword(m,p)},
 async anlegen(m,p){await ready;const x=await firebase.auth().createUserWithEmailAndPassword(m,p);await x.user.sendEmailVerification()},
 async neu(m){await ready;await firebase.auth().sendPasswordResetEmail(m)},
 async token(){return firebase.auth().currentUser.getIdToken()},
 async nochmal(){await firebase.auth().currentUser.sendEmailVerification()},
 async pruefen(){const u=firebase.auth().currentUser;if(!u)return false;await u.reload();if(!firebase.auth().currentUser.emailVerified)return false;await firebase.auth().currentUser.getIdToken(true);return true},
 async angemeldet(){await ready;return!!firebase.auth().currentUser},
 async offen(){await ready;const u=firebase.auth().currentUser;return!!u&&!u.emailVerified}};
window.vxLogout=async()=>{await firebase.auth().signOut();location.reload()}})();
