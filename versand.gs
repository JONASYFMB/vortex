// Verschickt die Mitgliedskarten automatisch über dein Gmail.
// Nur der angemeldete Gründer kann damit etwas verschicken.
const GRUENDER = 'ghost4ops8@gmail.com';
const API_KEY = 'AIzaSyDeLN--PFKR7yCVdV7qJLS0P78d_6qvMY0';

function antwort(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, {
      method: 'post', contentType: 'application/json',
      payload: JSON.stringify({ idToken: String(d.token || '') }), muteHttpExceptions: true
    });
    const u = (JSON.parse(r.getContentText()).users || [])[0];
    if (!u || !u.emailVerified || String(u.email).toLowerCase() !== GRUENDER) return antwort({ ok: false, grund: 'anmeldung' });
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(d.an || '') || String(d.pdf || '').length > 8000000) return antwort({ ok: false, grund: 'daten' });
    MailApp.sendEmail({
      to: d.an, subject: String(d.betreff).slice(0, 150), body: String(d.text).slice(0, 3000), name: 'VORTEX Fanclub',
      attachments: [Utilities.newBlob(Utilities.base64Decode(d.pdf), 'application/pdf', 'VORTEX_Karte.pdf')]
    });
    return antwort({ ok: true });
  } catch (err) {
    return antwort({ ok: false, grund: 'fehler' });
  }
}

// Einmal ausführen, damit Google nach der Erlaubnis fragt
function einrichten() {
  MailApp.getRemainingDailyQuota();
  UrlFetchApp.fetch('https://www.google.com', { muteHttpExceptions: true });
}
