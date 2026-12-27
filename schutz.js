// Verhindert, dass fremde Seiten den Club unsichtbar einbetten und Klicks abfangen
if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location=window.self.location.href}catch{}}
