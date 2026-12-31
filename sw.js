const PREFIX='rihlatul-falah-27-';
const CACHE=PREFIX+'v5';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg'];
// Firebase code and fonts from other sites, kept for offline use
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

// Network first: new versions show up when online; cache is used offline.
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin){
    if(!HOSTS.includes(url.hostname))return;
    event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{
      if(res.ok||res.type==='opaque'){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)));}
      return res;
    })));
    return;
  }
  const isCheck=url.searchParams.has('t'); // version check: never cached
  const net=fetch(req,{cache:'no-cache'}).then(res=>{
    if(res.ok&&!isCheck){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)));}
    return res;
  });
  const saved=()=>caches.match(req,{ignoreSearch:req.mode==='navigate'}).then(hit=>hit||(req.mode==='navigate'?caches.match('./index.html'):undefined));
  // Slow network: after 3 seconds open the saved copy instead of waiting.
  const slow=new Promise(done=>setTimeout(done,3000)).then(saved).then(hit=>hit||net);
  event.respondWith((isCheck?net:Promise.race([net,slow])).catch(()=>saved().then(hit=>hit||Response.error())));
  event.waitUntil(net.catch(()=>{}));
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window'}).then(list=>list[0]?list[0].focus():self.clients.openWindow('./')));
});
