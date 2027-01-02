const PREFIX='rihlatul-falah-27-';
const CACHE=PREFIX+'v7';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg'];
const HOSTS=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
const LIBS=['app','auth','firestore'].map(n=>'https://www.gstatic.com/firebasejs/13.5.0/firebase-'+n+'.js');
const WAIT=5000; // internet ধীর হলে এতক্ষণ পরে জমানো অ্যাপ খুলবে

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

// অ্যাপ: আগে internet থেকে নতুনটা, না পেলে জমানোটা। বাকি ফাইল: আগে জমানোটা।
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const own=url.origin===self.location.origin;
  if(!own&&!HOSTS.includes(url.hostname))return;
  if(own&&(url.searchParams.has('t')||url.pathname.startsWith('/__/')))return; // version check, Firebase login
  const root=new URL('./',self.location.href).pathname;
  const isApp=own&&req.mode==='navigate'&&(url.pathname===root||url.pathname===root+'index.html');
  if(isApp){
    const net=fetch(url.href,{cache:'no-store',credentials:'same-origin'}).then(async res=>{
      if(!res.ok)throw new Error(res.status);
      const cache=await caches.open(CACHE);await cache.put('./index.html',res.clone());
      return res;
    });
    event.waitUntil(net.catch(()=>{}));
    event.respondWith(caches.open(CACHE).then(async cache=>{
      const saved=await cache.match('./index.html');
      if(!saved)return net;
      const slow=new Promise(done=>setTimeout(()=>done(saved),WAIT));
      return Promise.race([net.catch(()=>saved),slow]);
    }));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const hit=await cache.match(req);
    if(hit)return hit;
    const res=await fetch(req);
    if(res.ok||res.type==='opaque')event.waitUntil(cache.put(req,res.clone()));
    return res;
  }));
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window'}).then(list=>list[0]?list[0].focus():self.clients.openWindow('./')));
});
