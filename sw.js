const C='pm-v10';
const PRE=['./','./index.html','./mancing.html','./chat.html','./pulau3.html','./kota.html','./keyboard-pc.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const PUSH_URL='https://noisy-boat-ff4e.aduduter2.workers.dev';
// pasang: tiap file disimpan sendiri-sendiri (selalu ambil versi terbaru dari server, bukan dari cache browser)
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(PRE.map(u=>fetch(u,{cache:'no-cache'}).then(res=>{if(res.ok)return c.put(u,res)})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// halaman & kode (html/js/manifest) selalu dicek ke server dulu, tidak pakai cache HTTP browser yang bisa basi sampai 10 menit
function isCode(r,u){return r.mode==='navigate'||u.pathname.endsWith('/')||/\.(html|js|webmanifest)$/i.test(u.pathname)}
// jaringan dulu; kalau lambat (>4 dtk) atau putus, pakai salinan tersimpan
function netFirst(r,u){
  return new Promise(resolve=>{
    let done=false;
    const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined));
    const t=setTimeout(()=>{fromCache().then(m=>{if(m&&!done){done=true;resolve(m)}})},4000);
    const req=isCode(r,u)?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r);
    req.then(res=>{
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
  e.respondWith(netFirst(r,u));
});
// uid + token FCM disimpan halaman chat di IndexedDB, dipakai untuk membalas tanda terima
function kvGet(k){
  return new Promise(res=>{
    try{
      const q=indexedDB.open('pm-push',1);
      q.onupgradeneeded=()=>q.result.createObjectStore('kv');
      q.onerror=()=>res(null);
      q.onsuccess=()=>{try{const r=q.result.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)}catch(x){res(null)}};
    }catch(x){res(null)}
  });
}
// tanda terima: HP penerima sudah menerima DM -> Worker mencatat, pengirim melihat centang 2 abu-abu
async function ack(d){
  if(d.type!=='dm'||!d.from||d.from==='pub')return;
  try{
    const me=await kvGet('me');
    if(!me||!me.uid||!me.tok)return;
    await fetch(PUSH_URL,{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({type:'ack',to:me.uid,tok:me.tok,from:d.from})});
  }catch(x){}
}
// push dari FCM: tampilkan notifikasi kalau aplikasi tidak sedang dilihat
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json().data||{}}catch(x){}
  e.waitUntil((async()=>{
    const ap=ack(d);
    try{
      const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
      if(list.some(c=>c.visibilityState==='visible'))return;
      await self.registration.showNotification(d.title||'Pulau Mancing',{body:d.body||'Ada pesan baru',tag:'chat-'+(d.from||'x'),renotify:true,
        icon:'./icon-192.png',vibrate:d.type==='call'?[500,300,500,300,500]:[200],requireInteraction:d.type==='call',data:{id:d.from}});
    }finally{await ap}
  })());
});
// ketuk notifikasi chat: fokuskan aplikasi (beranda/launcher atau halaman langsung) dan buka percakapannya
self.addEventListener('notificationclick',e=>{
  const n=e.notification,id=String((n.data&&n.data.id)||'');
  n.close();
  e.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const isHub=c=>{try{return /\/(index\.html)?$/.test(new URL(c.url).pathname)}catch(x){return false}};
    const top=list.filter(c=>c.frameType!=='nested');
    const hub=top.find(isHub),chat=list.find(c=>/chat\.html/.test(c.url));
    // semua jendela ikut diberi tahu: beranda pindah ke Hype Chat, chat membuka percakapannya
    list.forEach(c=>{try{c.postMessage({t:'open',id:id})}catch(x){}});
    const front=hub||top.find(c=>/chat\.html/.test(c.url))||top[0];
    if(front){try{await front.focus()}catch(x){}}
    if(hub||chat)return;
    if(front){try{await front.navigate('./chat.html#c='+encodeURIComponent(id))}catch(x){}return}
    await self.clients.openWindow('./chat.html#c='+encodeURIComponent(id));
  })());
});
