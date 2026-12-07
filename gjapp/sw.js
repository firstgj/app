/* 예전 설치 앱(/gjapp/) 정리용 (2026-12-07): 이 경로의 옛 앱 설정만 지우고 첫 화면으로 보냄 */
self.addEventListener("install",function(e){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil((async function(){
  try{var k=await caches.keys();await Promise.all(k.filter(function(x){return x!=="gjapp-v153"}).map(function(x){return caches.delete(x)}))}catch(_){}
  try{await self.registration.unregister()}catch(_){}
  try{var cs=await self.clients.matchAll({type:"window"});cs.forEach(function(c){try{var u=new URL(c.url);c.navigate("/"+u.search+u.hash)}catch(_){}})}catch(_){}
})())});
