const C='pm-v5';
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
