const V='12260854',SHELL='shell-'+V;
/* 브라우저가 10분 동안 들고 있는 옛 파일을 쓰지 않고 서버에 물어봄 */
const fresh=l=>l.map(u=>new Request(u,{cache:'no-cache'}));
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(fresh(['./','app.css?v='+V,'app.js?v='+V,'manifest.webmanifest','icon-192.png']))).then(()=>caches.open('data')).then(c=>c.addAll(fresh(['data/index.json','data/link.json']))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('shell-')&&x!==SHELL).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const put=(n,r,s)=>{if(s.ok){const c=s.clone();caches.open(n).then(x=>(/\/data\//.test(r.url)?x.delete(r,{ignoreSearch:true}):Promise.resolve()).then(()=>x.put(r,c)))}return s};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!font&&u.origin!==location.origin)return;
 if(font||/\/q\//.test(u.pathname))return e.respondWith(caches.match(r).then(m=>m||fetch(r).then(s=>put(font?'font':'data',r,s))));
 /* 판 번호가 붙은 파일은 바뀌지 않으므로 기기 것을 먼저 쓰고 나머지는 연결이 느리면 1.5초 뒤에 기기 것을 씀 */
 const data=/\/data\//.test(u.pathname),name=data?'data':SHELL,net=()=>(u.search.startsWith('?v=')?fetch(r):fetch(r.url,{cache:'no-cache'})).then(s=>{if(!s.ok)throw Error(s.status);return put(name,r,s)}),old=()=>caches.match(r,{ignoreSearch:data}).then(m=>m||(r.mode==='navigate'?caches.match('./'):undefined));
 if(u.search.startsWith('?v='))return e.respondWith(caches.match(r).then(m=>m||net().catch(()=>old().then(m=>m||Response.error()))));
 const n=net();e.waitUntil(n.catch(()=>{}));
 e.respondWith(Promise.race([n,new Promise(k=>setTimeout(k,1500)).then(old).then(m=>m||n)]).catch(()=>old().then(m=>m||Response.error())))});
