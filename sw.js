// ネット優先：いつも最新版を開き、つながらないときだけ前回の保存分を使う
// 自分のサイトのファイルは、ブラウザ側の一時保存（最大10分）も使わず毎回サーバーに確認する（直したのに古い版が開くのを防ぐ）
const C='senga-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request;
  if(q.method!=='GET')return;
  const own=new URL(q.url).origin===self.location.origin;
  const net=own?fetch(q,{cache:'no-cache'}).catch(()=>fetch(q)):fetch(q);
  e.respondWith(net.then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(q,cp)).catch(()=>{});return r;})
    .catch(()=>caches.match(q).then(r=>r||(own?caches.match(q,{ignoreSearch:true}):r))));
});
