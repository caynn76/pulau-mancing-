const C='pm-v7';
const PRE=['./','./index.html','./chat.html','./pulau3.html','./kota.html','./keyboard-pc.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
// pasang: tiap file disimpan sendiri-sendiri, satu file hilang tidak membatalkan yang lain
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(PRE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// jaringan dulu; kalau lambat (>4 dtk) atau putus, pakai salinan tersimpan
function netFirst(r){
  return new Promise(resolve=>{
    let done=false;
    const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined));
    const t=setTimeout(()=>{fromCache().then(m=>{if(m&&!done){done=true;resolve(m)}})},4000);
    fetch(r).then(res=>{
      clearTimeout(t);
      if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}
      if(!done){done=true;resolve(res)}
    }).catch(()=>{
      clearTimeout(t);if(done)return;
      fromCache().then(m=>{done=true;resolve(m||Response.error())});
    });
  });
}
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(/\.(mp3|m4a|ogg|wav)$/i.test(u.pathname)||r.headers.has('range')||u.pathname.includes('/pulau4/'))return;
  e.respondWith(netFirst(r));
});
// push dari FCM: tampilkan notifikasi kalau aplikasi tidak sedang dilihat
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json().data||{}}catch(x){}
  e.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    if(list.some(c=>c.visibilityState==='visible'))return;
    await self.registration.showNotification(d.title||'Pulau Mancing',{body:d.body||'Ada pesan baru',tag:'chat-'+(d.from||'x'),renotify:true,
      icon:'./icon-192.png',vibrate:d.type==='call'?[500,300,500,300,500]:[200],requireInteraction:d.type==='call',data:{id:d.from}});
  })());
});
// ketuk notifikasi chat: fokuskan aplikasi dan buka percakapannya
self.addEventListener('notificationclick',e=>{
  const n=e.notification,id=String((n.data&&n.data.id)||'');
  n.close();
  e.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const chat=list.find(c=>/chat\.html/.test(c.url));
    const any=chat||list[0];
    if(chat){
      try{await chat.focus()}catch(x){}
      chat.postMessage({t:'open',id:id});
      return;
    }
    if(any){
      try{await any.focus()}catch(x){}
      try{await any.navigate('./chat.html#c='+encodeURIComponent(id))}catch(x){}
      return;
    }
    await self.clients.openWindow('./chat.html#c='+encodeURIComponent(id));
  })());
});
