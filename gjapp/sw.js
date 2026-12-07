/* 알림 전용 서비스워커 (2026-12-07): 알림 서버 설정이 /gjapp/ 위치를 쓰므로 여기서 알림을 받음. 화면 저장은 하지 않음 */
try{importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js")}catch(e){}
self.addEventListener("install",function(e){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
