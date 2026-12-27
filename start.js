// Verbindet die Seiten mit Firebase, sobald config.js ausgefüllt ist
(()=>{const c=window.VORTEX;if(!c?.firebase?.apiKey)return;
const load=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/firebase-'+n+'-compat.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const ready=(async()=>{for(const n of['app','auth','firestore'])await load(n);firebase.initializeApp(c.firebase);firebase.auth().languageCode='de';await new Promise(r=>{const u=firebase.auth().onAuthStateChanged(()=>{r();setTimeout(()=>u())})});
 // Nach dem Klick auf den Bestätigungslink den neuen Stand holen
 const u=firebase.auth().currentUser;if(u&&!u.emailVerified)try{await u.reload();if(firebase.auth().currentUser.emailVerified)await firebase.auth().currentUser.getIdToken(true)}catch{}})();
ready.catch(()=>{});
const isOwner=async()=>{const u=firebase.auth().currentUser;return!!u&&u.emailVerified&&(u.email||'').toLowerCase()===c.gruender.toLowerCase()};
window.claude={use:async n=>{try{await ready}catch{return null}return n==='db'?firebase.firestore():n==='user'?{isOwner}:null}};
// Anmeldung nur für die Gründer-Adresse. Ohne bestätigte E-Mail geben die Regeln keine Daten frei.
window.vxLogin={mail:c.gruender,
 async anmelden(p){await ready;await firebase.auth().signInWithEmailAndPassword(c.gruender,p);location.reload()},
 async anlegen(p){await ready;const x=await firebase.auth().createUserWithEmailAndPassword(c.gruender,p);await x.user.sendEmailVerification()},
 async neu(){await ready;await firebase.auth().sendPasswordResetEmail(c.gruender)},
 async token(){return firebase.auth().currentUser.getIdToken()},
 async nochmal(){await firebase.auth().currentUser.sendEmailVerification()},
 async pruefen(){const u=firebase.auth().currentUser;if(!u)return false;await u.reload();if(!firebase.auth().currentUser.emailVerified)return false;await firebase.auth().currentUser.getIdToken(true);return true},
 async offen(){await ready;const u=firebase.auth().currentUser;return!!u&&!u.emailVerified}};
window.vxLogout=async()=>{await firebase.auth().signOut();location.reload()}})();
