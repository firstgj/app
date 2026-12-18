/* 처음부터 신청 직전까지 들어온 경로를 기기에 차례로 기록해요 (2026-12-18)
   예: naver:12/15>sms:12/16>insta:12/17 — 같은 경로가 이어지면 한 번만, 최대 10개 */
(function(){
 var L=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
 window.gjRT=function(){try{var a=JSON.parse(L("gjrt")||"[]");return a.map(function(x){return x.s+":"+x.d}).join(">")}catch(e){return""}};
 try{
  if(L("gjadm")==="1"||L("gjstaff")==="1")return;
  var ss=window.sessionStorage;if(ss.getItem("gjrt1"))return;ss.setItem("gjrt1","1");
  var h="";try{h=document.referrer?new URL(document.referrer).hostname:""}catch(e){}
  if(h&&(h===location.hostname||/(^|\.)firstgj\.kr$|github\.io$/.test(h)))return; // 홈페이지 안에서 이동한 건 빼요
  var q="";try{q=(new URL(location.href).searchParams.get("from")||"").replace(/[^0-9A-Za-z가-힣_-]/g,"").slice(0,20)}catch(e){}
  if(!q){var ua=navigator.userAgent,std=false;try{std=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(e){}
   q=/KAKAOTALK/i.test(ua)?"kakao":/Instagram/i.test(ua)?"insta":/NAVER\(/i.test(ua)||/naver/.test(h)?"naver":/instagram/.test(h)?"insta":/kakao|daum/.test(h)?"kakao":/google/.test(h)?"google":/youtube/.test(h)?"youtube":/facebook|FBAN|FBAV/.test(h+ua)?"facebook":h?h.slice(0,20):(std?"app":"direct")}
  var n=new Date(Date.now()+9*36e5),d=(n.getUTCMonth()+1)+"/"+n.getUTCDate();
  var a=[];try{a=JSON.parse(L("gjrt")||"[]")}catch(e){}
  if(!a.length||a[a.length-1].s!==q)a.push({s:q,d:d});
  if(a.length>10)a=[a[0]].concat(a.slice(-9));
  L("gjrt",JSON.stringify(a));
 }catch(e){}
})();
