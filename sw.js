const SHELL='deen-shell-v1';
const ASSETS=['./','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/favicon-32.png'];
const EXTRA=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('deen-shell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const same=u.origin===location.origin;
  // الكتب: تُخدم من الكاش لو انحفظت، ولا تُحفظ تلقائياً (الصفحة تحفظها عند الفتح)
  if(same&&u.pathname.includes('/books/')){
    e.respondWith(caches.match(u.href,{ignoreSearch:true}).then(m=>m||fetch(r)));return;
  }
  if(r.headers.has('range'))return;
  // بيانات القرآن والحديث والتلاوات تدير كاشها الصفحة نفسها (deen-data)
  if(!same&&!EXTRA.includes(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;
  }
  e.respondWith(caches.match(r).then(m=>{
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))caches.open(SHELL).then(c=>c.put(r,res.clone()));return res}).catch(()=>m);
    return m||net;
  }));
});
