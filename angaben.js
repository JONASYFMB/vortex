// HIER DEINE RECHTLICHEN ANGABEN EINTRAGEN (nur zwischen den Anführungszeichen ändern).
// Verantwortlich muss ein Erwachsener sein. Bist du unter 18, trägt sich ein Elternteil ein und muss einverstanden sein.
// Solange etwas in [ ] steht, ist es auf der Seite gelb markiert. Leere Felder '' werden ausgeblendet.
window.ANGABEN={
  name:'[VOR- UND NACHNAME DES VERANTWORTLICHEN ERWACHSENEN]',
  strasse:'[STRASSE UND HAUSNUMMER]',
  ort:'[PLZ UND ORT]',
  mail:'ghost4ops8@gmail.com',
  telefon:'[TELEFONNUMMER]',
  // Wer hat das Einebeissen-Motiv gezeichnet oder die Rechte daran?
  bildrechte:'Gestaltung vom Gründer des Fanclubs VORTEX. Der Totenkopf beruht auf einer lizenzfreien Vorlage aus dem Internet.',

  // Erst ausfüllen, wenn der SK Rapid SCHRIFTLICH Ja gesagt hat und ein Erwachsener zugestimmt hat. Datum der Erlaubnis,
  // zum Beispiel '10. Jänner 2027'. Dann steht der Satz dazu im Shop. Leer heißt: Es gibt keine Erlaubnis.
  erlaubnis:'',

  // AB HIER NUR FÜR DEN SHOP. Er bleibt zu, solange bei diesen Feldern etwas in [ ] steht.
  // Wortlaut des Gewerbes, zum Beispiel 'Handelsgewerbe'. Braucht ihr laut WKO keines: ''
  gewerbe:'[WORTLAUT DES GEWERBES]',
  behoerde:'[GEWERBEBEHÖRDE, ZUM BEISPIEL BEZIRKSHAUPTMANNSCHAFT]',
  kammer:'[WIRTSCHAFTSKAMMER DES BUNDESLANDES]',
  // UID-Nummer vom Finanzamt, sieht so aus: ATU12345678. Kleinunternehmer haben meistens keine, dann so lassen.
  // Niemals eine erfinden oder die von jemand anderem nehmen!
  uid:'keine (Kleinunternehmer)',
  // Stimmt nur, wenn der Verkäufer Kleinunternehmer ist. Sonst vorher mit dem Finanzamt klären.
  umsatzsteuer:'Umsatzsteuerbefreit – Kleinunternehmer gem. § 6 Abs. 1 Z 27 UStG',
  // Wer hat die Sachen hergestellt? Name, Postadresse und E-Mail. Steht auf der Rechnung oder beim Hersteller auf der Webseite.
  hersteller:'Ultras Mariusz Nowak (Ultrasshop.com), ul. Ogrodowa 167, 33-300 Nowy Sącz, Polen, contact@ultrasshop.com',
  herstellerSticker:'Ultras Mariusz Nowak (Ultrasshop.com), ul. Ogrodowa 167, 33-300 Nowy Sącz, Polen, contact@ultrasshop.com',
  // Frag die Hersteller nach Warnhinweisen. Haben sie keine: 'Keine besonderen Hinweise laut Hersteller'
  sicherheit:'Keine besonderen Hinweise laut Hersteller',
  sicherheitSticker:'Keine besonderen Hinweise laut Hersteller',
  // Schlüsselanhänger druckt der Club selbst. Hersteller ist dann der Verkäufer, das füllt sich unten von selbst aus.
  herstellerAnhaenger:'',
  materialAnhaenger:'PLA (Kunststoff aus dem 3D-Drucker)',
  sicherheitAnhaenger:'Kein Spielzeug. Kleinteile können verschluckt werden, nicht für Kinder unter 3 Jahren.',
  // Sturmhaube und Fahne kommen auch von Ultrasshop, das Material steht dort beim Produkt
  materialSturmhaube:'85 % Polyester, 15 % Elasthan (laut Hersteller)',
  sicherheitSturmhaube:'Kein Spielzeug, nicht für kleine Kinder. Mund und Nase sind verdeckt.',
  hinweisSturmhaube:'In Österreich darfst du an öffentlichen Orten dein Gesicht nicht verhüllen. Sonst drohen bis zu 150 € Strafe. Ausnahmen gibt es zum Beispiel bei Frost, Sport und Fasching.',
  materialFahne:'Polyester, 110 g/m² (laut Hersteller)',
  sicherheitFahne:'Kein Spielzeug. Pass mit der Stange auf andere auf. Im Stadion gelten die Regeln vom Verein.',
  // Woraus ist die 1-m-Stange und wer stellt sie her? Zum Beispiel 'Holz, Hersteller: Name, Adresse, E-Mail'
  stange:'PVC, 1 m lang, 2 cm dick, von Ultrasshop.com',
  // Steht auf dem Etikett, zum Beispiel '100 % Polyacryl'
  material:'Polyester, 210 g/m² (laut Hersteller)',
  lieferzeit:'höchstens 6 Wochen (schneller, wenn die Sachen schon bei uns liegen)'
};
// Selbst gedruckt: Der Verkäufer (Erwachsener) steht als Hersteller da, sobald oben seine Daten eingetragen sind
{const A=window.ANGABEN,d=[A.name,A.strasse,A.ort];if(!A.herstellerAnhaenger)A.herstellerAnhaenger=d.some(x=>x.startsWith('['))?'[SELBST GEDRUCKT, NAME UND ADRESSE VOM VERKÄUFER FEHLEN NOCH]':'Selbst gedruckt von '+[...d,A.mail].join(', ')}
window.ERLAUBNIS_SATZ=t=>'Das Logo des SK Rapid verwenden wir mit schriftlicher Erlaubnis des Vereins vom '+t+'.';
// Was für den Shop noch fehlt (wird im Ersteller angezeigt)
window.ANGABEN_FEHLT=()=>['name','strasse','ort','telefon','bildrechte','gewerbe','behoerde','kammer','umsatzsteuer','hersteller','herstellerSticker','sicherheit','sicherheitSticker','material','herstellerAnhaenger','materialAnhaenger','sicherheitAnhaenger','materialSturmhaube','sicherheitSturmhaube','materialFahne','sicherheitFahne','stange','lieferzeit'].filter(k=>{const v=String(window.ANGABEN[k]??'').trim();return v.startsWith('[')||(!v&&!['gewerbe','behoerde','kammer'].includes(k))});
