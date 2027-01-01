const PREFIX='rihlatul-falah-27-';
const CACHE=PREFIX+'v6'; // index.html-এর Update বাটনেও এই নাম
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg'];
const HOSTS=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
const LIBS=['app','auth','firestore'].map(n=>'https://www.gstatic.com/firebasejs/13.5.0/firebase-'+n+'.js');

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE)
    .then(cache=>cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))
      .then(()=>Promise.allSettled(LIBS.map(url=>cache.add(url)))))
    .then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});

// Cache first: অ্যাপ সাথে সাথে খোলে। নতুন version আসে শুধু Update বাটনে।
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const own=url.origin===self.location.origin;
  if(!own&&!HOSTS.includes(url.hostname))return;
  if(own&&(url.searchParams.has('t')||url.pathname.startsWith('/__/')))return; // version check, Firebase login
  const root=new URL('./',self.location.href).pathname;
  const isApp=own&&req.mode==='navigate'&&(url.pathname===root||url.pathname===root+'index.html');
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const hit=await cache.match(isApp?'./index.html':req);
    if(hit)return hit;
    const res=await fetch(req);
    if(res.ok||res.type==='opaque')event.waitUntil(cache.put(isApp?'./index.html':req,res.clone()));
    return res;
  }));
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window'}).then(list=>list[0]?list[0].focus():self.clients.openWindow('./')));
});
