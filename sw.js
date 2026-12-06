const C='koperasi-v32',F=['./','index.html','data.js','info.js','manifest.json','icon-192.png','icon-512.png','logo-koperasi.png'];
const ok=r=>r&&(r.ok||r.type==='opaque');
const tell=async m=>{for(const c of await self.clients.matchAll())c.postMessage(m)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Simpan hasil ambilan; bila isi file berubah dari simpanan lama, beri tahu halaman.
async function simpan(req,r,cek){const c=await caches.open(C);const lama=cek?await c.match(req):null;await c.put(req,r.clone());
 if(lama&&r.type!=='opaque'){const[a,b]=await Promise.all([lama.text(),r.clone().text()]);if(a!==b)tell('upd')}}
// Data (data.js, info.js): ambil dari internet dulu (maks 3 detik) supaya PIN/saldo terbaru; gagal/lambat/offline -> pakai simpanan.
function dataDulu(e,req){
 const net=fetch(req).then(async r=>{if(ok(r))await simpan(req,r,true);return r});
 e.waitUntil(net.catch(()=>{}));
 const tunggu=new Promise((_,j)=>setTimeout(j,3000));
 return Promise.race([net,tunggu]).catch(()=>caches.match(req).then(m=>m||net));
}
// Lainnya (halaman, ikon, font): tampilkan dari simpanan SEKETIKA, lalu perbarui diam-diam di belakang untuk pembukaan berikutnya.
function cepat(e,req){
 const net=fetch(req).then(async r=>{if(ok(r))await simpan(req,r,req.destination==='document'||req.destination==='script');return r}).catch(()=>null);
 e.waitUntil(net);
 return caches.match(req,{ignoreSearch:true}).then(m=>m||net.then(r=>r||caches.match('index.html')));
}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 const u=new URL(q.url);if(u.protocol!=='https:'&&u.protocol!=='http:')return;
 e.respondWith(u.origin===location.origin&&/\/(data|info)\.js$/.test(u.pathname)?dataDulu(e,q):cepat(e,q))});
