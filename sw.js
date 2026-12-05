/* Service worker enviro.go: offline-first.
   - Berkas aplikasi: cache dulu, diperbarui di belakang layar.
   - Data wilayah (kecamatan/desa): jaringan dulu, jatuh ke cache saat tanpa sinyal.
   Naikkan VERSION setiap kali berkas aplikasi diubah agar HP mengambil versi baru. */
const VERSION='enviro-go-v2.0.0';
const CORE=[
 './','index.html',
 'shared/app.css','shared/app.js','shared/icons.js','shared/wilayah.js',
 'petani/','petani/index.html','petani/manifest.webmanifest',
 'driver/','driver/index.html','driver/manifest.webmanifest',
 'hub/','hub/index.html','hub/manifest.webmanifest',
 'icons/petani-192.png','icons/driver-192.png','icons/hub-192.png','icons/launcher-192.png',
 'icons/petani-512.png','icons/driver-512.png','icons/hub-512.png','icons/launcher-512.png'
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='enviro-go-wilayah').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.hostname==='www.emsifa.com'){
  e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open('enviro-go-wilayah').then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req)));return;
 }
 if(url.origin!==self.location.origin)return;
 e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>{
  const net=fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp))}return r}).catch(()=>hit);
  return hit||net;
 }));
});
