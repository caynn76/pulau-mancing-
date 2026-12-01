/* ===== Pintasan keyboard PC: buka menu, navigasi panel, dan aksi tanpa mouse =====
   Menempel ke tombol yang sudah ada (tidak mengubah logika game). Aman di HP: hanya bereaksi pada tombol keyboard.
   Sudah ada di game: WASD/panah jalan, Shift lari, Spasi/Enter aksi (tahan untuk lempar jauh), Q/E/R ganti joran-umpan-lempar,
   1-4 hotbar, M peta, H bantuan, T chat, Esc tutup. Ditambah di sini: */
(function(){
 const $=id=>document.getElementById(id);
 const MENU={KeyI:'bag',KeyP:'shp',KeyG:'gch',KeyB:'bk',KeyJ:'qs',KeyK:'sk',KeyO:'snd',KeyY:'mp'};
 const CLICK={KeyF:'fs',KeyZ:'cmpb',KeyX:'cmpp',KeyC:'emb'};
 const NAMA={KeyI:'Tas',KeyP:'Toko',KeyG:'Gacha',KeyB:'Buku',KeyJ:'Tugas',KeyK:'Skin',KeyO:'Setelan',KeyY:'Mabar'};
 const typing=e=>{const t=e.target;return !!t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!(t.type==='range'||t.type==='checkbox'||t.type==='button')||t.isContentEditable)};
 const panelOpen=()=>{const p=$('panel');return !!p&&p.style.display==='block'};
 const splash=()=>!!$('splash');
 const overlay=()=>!!($('sgov')||$('tqov')||$('rodm')||$('mysov')||$('kbh'));
 const visible=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none'};
 const press=el=>{if(!el)return false;el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'mouse',isPrimary:true,button:0}));return true};
 const clr=()=>{try{for(const c in KP)delete KP[c];setMove(0,0)}catch(e){}};
 let lastMenu='';
 // gaya fokus yang terlihat
 const css=document.createElement('style');css.textContent='#panel button:focus-visible,#panel input:focus-visible,#panel select:focus-visible{outline:3px solid #ffd23f!important;outline-offset:2px;box-shadow:0 0 0 2px rgba(0,0,0,.5)}#kbh{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6)}#kbh>div{background:#0f1f2c;color:#eaf2f7;border:2px solid #ffb347;border-radius:14px;padding:16px 20px;max-width:min(92vw,560px);max-height:88vh;overflow:auto;font:14px/1.5 system-ui,sans-serif}#kbh h3{margin:0 0 8px;color:#ffb347}#kbh table{border-collapse:collapse;width:100%}#kbh td{padding:3px 8px;border-bottom:1px solid rgba(255,255,255,.08)}#kbh td:first-child{white-space:nowrap}#kbh kbd{background:#223a4d;border:1px solid #4d6a80;border-bottom-width:2px;border-radius:5px;padding:0 6px;font:600 12px monospace;color:#ffd23f}';
 document.head.appendChild(css);
 function listBtns(){const p=$('panel');if(!p)return [];return [...p.querySelectorAll('button,input[type=range],input[type=checkbox],select,a[href]')].filter(b=>!b.disabled&&visible(b))}
 function focusEl(el){try{el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}
 function nearest(list,cx,cy){let b=null,bd=1e12;for(const el of list){const r=el.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,d=dx*dx+dy*dy;if(d<bd){bd=d;b=el}}return b}
 const first=l=>l.find(b=>!b.classList.contains('pclose'))||l[0];
 function nav(d){const list=listBtns();if(!list.length)return;const p=$('panel'),a=document.activeElement;
  if(!a||!list.includes(a)){focusEl(first(list));return}
  const rc=a.getBoundingClientRect(),cx=rc.left+rc.width/2,cy=rc.top+rc.height/2;let best=null,bs=1e12;
  for(const b of list){if(b===a)continue;const r=b.getBoundingClientRect(),x=r.left+r.width/2-cx,y=r.top+r.height/2-cy,along=x*d[0]+y*d[1];if(along<=2)continue;const perp=Math.abs(x*d[1])+Math.abs(y*d[0]);const sc=along+perp*2.2;if(sc<bs){bs=sc;best=b}}
  if(best)focusEl(best);else if(d[1]!==0)p.scrollBy({top:d[1]*120,behavior:'smooth'})}
 function help(){if($('kbh'))return;const o=document.createElement('div');o.id='kbh';
  const rows=[['<kbd>W A S D</kbd> / <kbd>←↑↓→</kbd>','Jalan (tahan <kbd>Shift</kbd> untuk lari)'],['<kbd>Spasi</kbd> / <kbd>Enter</kbd>','Aksi: lempar kail, tarik, bicara (tahan untuk lempar jauh)'],['<kbd>Q</kbd> <kbd>E</kbd> <kbd>R</kbd>','Ganti joran, ganti umpan, lempar ulang'],['<kbd>1</kbd>–<kbd>4</kbd>','Pilih slot hotbar'],
   ['<kbd>I</kbd> Tas · <kbd>P</kbd> Toko · <kbd>G</kbd> Gacha','Buka menu'],['<kbd>B</kbd> Buku · <kbd>J</kbd> Tugas · <kbd>K</kbd> Skin','Buka menu'],['<kbd>O</kbd> Setelan · <kbd>Y</kbd> Mabar · <kbd>M</kbd> Peta · <kbd>H</kbd> Bantuan','Buka menu'],
   ['<kbd>T</kbd> Chat · <kbd>C</kbd> Emot','Teman'],['<kbd>Z</kbd> Pulang · <kbd>X</kbd> Ke pin · <kbd>F</kbd> Layar penuh','Pintasan'],
   ['Di dalam menu: <kbd>W A S D</kbd>/<kbd>panah</kbd>','Pindah tombol'],['<kbd>Enter</kbd> / <kbd>Spasi</kbd>','Tekan tombol yang disorot'],['<kbd>Esc</kbd> atau tombol menu yang sama','Tutup menu'],['<kbd>?</kbd> / <kbd>F1</kbd>','Daftar ini']];
  o.innerHTML='<div><h3>⌨️ Pintasan keyboard</h3><table>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table><p style="margin:10px 0 0;opacity:.7">Tekan tombol apa saja untuk menutup.</p></div>';
  document.body.appendChild(o);const close=ev=>{if(ev&&ev.type==='keydown'&&(ev.key==='Shift'||ev.key==='Control'||ev.key==='Alt'))return;o.remove();removeEventListener('keydown',close,true);o.removeEventListener('pointerdown',close)};
  setTimeout(()=>{addEventListener('keydown',ev=>{ev.preventDefault();ev.stopImmediatePropagation();close(ev)},{capture:true,once:true});o.addEventListener('pointerdown',close)},60)}
 // layar dialog NPC (Sosok Misterius, Kak Kerang, Kak Tanya) dan menu joran: Esc menutup, Enter/Spasi menekan tombol utama
 const OVS=['mysov','sgov','tqov','rodm'];
 function ovKeys(e){const o=OVS.map($).find(Boolean);if(!o||e.ctrlKey||e.metaKey||e.altKey)return false;
  const bs=[...o.querySelectorAll('button')].filter(visible),cl=bs.find(b=>/^(tutup|pergi|batal|keluar|nanti|✕|×)/i.test((b.textContent||'').trim())),pr=bs.find(b=>b!==cl),inp=/^(INPUT|TEXTAREA)$/.test((e.target||{}).tagName||'');
  if(e.code==='Escape'){if(cl){e.preventDefault();e.stopImmediatePropagation();cl.click();return true}return false}
  if(e.code==='Enter'||(e.code==='Space'&&!inp)){if(pr){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)pr.click();return true}}
  return false}
 addEventListener('keydown',e=>{
  if(ovKeys(e))return;
  if(splash()||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  // --- sedang di dalam panel: navigasi keyboard
  if(panelOpen()&&!overlay()){
   const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
   const a=document.activeElement,isRange=a&&a.tagName==='INPUT'&&a.type==='range';
   if(dirs[k]&&!(isRange&&dirs[k][0]!==0&&/^Arrow/.test(k))){e.preventDefault();e.stopImmediatePropagation();nav(dirs[k]);return}
   if(k==='Enter'||k==='Space'){const p=$('panel');
    if(a&&p.contains(a)&&(a.tagName==='BUTTON'||a.tagName==='A')){e.preventDefault();e.stopImmediatePropagation();const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;a.click();setTimeout(()=>{if(panelOpen()&&!p.contains(document.activeElement)){const l=listBtns(),n=nearest(l,cx,cy);if(n)focusEl(n)}},60);return}
    if(!a||!p.contains(a)){e.preventDefault();e.stopImmediatePropagation();const l=listBtns();if(l.length)focusEl(first(l));return}}
  }
  // --- pintasan global (hanya saat berjalan, bukan sedang memancing/minigame)
  if(e.repeat)return;
  if(e.key==='?'||k==='F1'){e.preventDefault();e.stopImmediatePropagation();help();return}
  if(overlay())return;
  let st0='walk';try{st0=st}catch(x){}
  if(st0!=='walk')return;
  if(MENU[k]){const id=MENU[k];if(panelOpen()&&lastMenu===id){e.preventDefault();e.stopImmediatePropagation();$('panel').style.display='none';lastMenu='';return}
   if(press($(id))){e.preventDefault();e.stopImmediatePropagation();lastMenu=id;clr();setTimeout(()=>{const l=listBtns();if(panelOpen()&&l.length&&!$('panel').contains(document.activeElement))focusEl(first(l))},90)}return}
  if(CLICK[k]){const el=$(CLICK[k]);if(el&&visible(el)){e.preventDefault();e.stopImmediatePropagation();el.click()}return}
 },true);
 // petunjuk sekali untuk pemain PC
 try{if(!matchMedia('(pointer:coarse)').matches&&!localStorage.getItem('pm-kbtip')){setTimeout(()=>{if(!splash()){localStorage.setItem('pm-kbtip','1');const t=$('toast');if(t){t.textContent='⌨️ Pintasan keyboard: tekan ? untuk daftar (I Tas · P Toko · G Gacha · B Buku)';t.style.display='block';setTimeout(()=>{t.style.display='none'},6000)}}},9000)}}catch(e){}
})();
