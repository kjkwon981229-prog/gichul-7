const V='12231326',SHELL='shell-'+V;
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(['./','app.css?v='+V,'app.js?v='+V,'manifest.webmanifest','icon-192.png'])).then(()=>caches.open('data')).then(c=>c.addAll(['data/index.json','data/link.json'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('shell-')&&x!==SHELL).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const put=(n,r,s)=>{if(s.ok){const c=s.clone();caches.open(n).then(x=>(/\/data\//.test(r.url)?x.delete(r,{ignoreSearch:true}):Promise.resolve()).then(()=>x.put(r,c)))}return s};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!font&&u.origin!==location.origin)return;
 if(font||/\/q\//.test(u.pathname))return e.respondWith(caches.match(r).then(m=>m||fetch(r).then(s=>put(font?'font':'data',r,s))));
 if(/\/data\//.test(u.pathname))return e.respondWith(fetch(r).then(s=>put('data',r,s)).catch(()=>caches.match(r,{ignoreSearch:true})));
 e.respondWith(fetch(r).then(s=>put(SHELL,r,s)).catch(()=>caches.match(r).then(m=>m||caches.match('./'))))});
