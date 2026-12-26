// Verbindet die Seiten mit Firebase, sobald config.js ausgefüllt ist
(()=>{const c=window.VORTEX;if(!c?.firebase?.apiKey)return;
const load=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/firebase-'+n+'-compat.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const ready=(async()=>{for(const n of['app','auth','firestore'])await load(n);firebase.initializeApp(c.firebase);await new Promise(r=>{const u=firebase.auth().onAuthStateChanged(()=>{r();setTimeout(()=>u())})})})();
ready.catch(()=>{});
const isOwner=async()=>{const u=firebase.auth().currentUser;return!!u&&u.emailVerified&&(u.email||'').toLowerCase()===c.gruender.toLowerCase()};
window.claude={use:async n=>{try{await ready}catch{return null}return n==='db'?firebase.firestore():n==='user'?{isOwner}:null}};
window.vxLogin=async()=>{await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());location.reload()};
window.vxLogout=async()=>{await firebase.auth().signOut();location.reload()}})();
