// Eerst het internet, anders de laatst bewaarde versie. Alleen eigen bestanden.
const C="c365";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(x=>{if(x.ok){const k=x.clone();caches.open(C).then(c=>c.put(r,k))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
// Meldingen: chat, dag klaar en herinnering
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch{}const chat=(d.naar||"chat")==="chat";
 e.waitUntil(Promise.all([self.registration.showNotification(d.title||"365 challenge",{body:d.body||"Je hebt een nieuw bericht",icon:"icons/192.png",badge:"icons/192.png",tag:d.tag||"chat-"+(d.id||0),data:chat?"chat":"vandaag"}),
  chat?self.navigator.setAppBadge?.().catch(()=>{}):0,clients.matchAll({type:"window"}).then(l=>l.forEach(c=>c.postMessage("nieuw")))]))});
self.addEventListener("notificationclick",e=>{const n=e.notification.data||"chat";e.notification.close();e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{const c=l[0];if(c){c.postMessage(n);return c.focus()}return clients.openWindow("./#"+n)}))});
