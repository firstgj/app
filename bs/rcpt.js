/* 영수증 그리기 공용 (2026-12-13) — 도착한 원서·영수증 보기 페이지에서 함께 써요 */
(function(){
const SEAL=new Image();SEAL.src="seal.png";window.RC_SEAL=SEAL;
window.rcSpec=function(n,d){d=String(d||"").trim();const mo=(d.match(/(\d+)\s*개월/)||[])[1],hr=(d.match(/일\s*(\d+)\s*시간/)||[])[1];if(!mo||!hr)return d;return "주 "+(/제과제빵기능사/.test(n)?3:2)+"회 · 1일 "+hr+"시간 · "+mo+"개월"};
window.rcReady=function(){return SEAL.complete?Promise.resolve():new Promise(r=>{SEAL.onload=SEAL.onerror=r})};
/* D={no,name,tel,ymd,pay,lines:[{n,d,a}],sum,dc,fin} */
window.rcDrawData=function(D){const W=1080,P=72,F='"Noto Sans KR",system-ui,sans-serif',cv=document.createElement("canvas");cv.width=W;cv.height=3600;const x=cv.getContext("2d");
 const fo=(w,z)=>{x.font=w+" "+z+"px "+F},R=(X,Y,w,h,r,col)=>{x.fillStyle=col;x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h);x.fill()},fit=(t,mw)=>{t=String(t);while(t.length>1&&x.measureText(t).width>mw)t=t.slice(0,-1);return t};
 const ys=String(D.ymd||"").split("-"),dt=ys.length===3?ys[0]+". "+(+ys[1])+". "+(+ys[2])+".":"",tel=String(D.tel||"").replace(/\D/g,""),telF=tel.replace(/^(\d{3})(\d{3,4})(\d{4})$/,"$1-$2-$3"),wn=n=>Math.round(n).toLocaleString()+"원";
 const L=(D.lines||[]).filter(l=>l&&l.n),showA=L.length===1||(L.length>1&&L.every(l=>l.a)&&L.reduce((s,l)=>s+l.a,0)===D.sum);
 x.fillStyle="#fff";x.fillRect(0,0,W,3600);x.fillStyle="#2a1810";x.fillRect(0,0,W,250);x.textBaseline="alphabetic";
 fo(700,30);x.fillStyle="#f9c53a";x.fillText("퍼스트바리스타제과제빵학원 부산점",P,96);fo(900,66);x.fillStyle="#fff";x.fillText("영 수 증",P,190);
 x.textAlign="right";fo(400,26);x.fillStyle="#e9dfd3";x.fillText(D.no||"",W-P,150);x.fillText("발행일 "+dt,W-P,192);x.textAlign="left";
 let y=320;const kv=(k,v)=>{fo(500,30);x.fillStyle="#8a7a6c";x.fillText(k,P,y);fo(700,34);x.fillStyle="#1d1410";x.fillText(v,P+200,y);y+=34;x.fillStyle="#efe6da";x.fillRect(P,y,W-2*P,2);y+=60};
 kv("받는 분",String(D.name||"").trim()+" 님");kv("연락처",telF);
 fo(800,30);x.fillStyle="#c45a2a";x.fillText("수강 내역",P,y);y+=24;R(P,y,W-2*P,62,0,"#faf5ee");fo(500,28);x.fillStyle="#6b5d52";x.fillText("과정",P+18,y+41);if(showA){x.textAlign="right";x.fillText("금액",W-P-18,y+41);x.textAlign="left"}y+=62;
 L.forEach(l=>{fo(700,32);x.fillStyle="#1d1410";x.fillText(fit(l.n,W-2*P-300),P+18,y+50);if(showA){x.textAlign="right";fo(500,32);x.fillText(wn(L.length===1?D.sum:l.a),W-P-18,y+50);x.textAlign="left"}let h=78;if(l.d){fo(400,25);x.fillStyle="#8a7a6c";x.fillText(fit(l.d,W-2*P-300),P+18,y+88);h=112}y+=h;x.fillStyle="#efe6da";x.fillRect(P,y,W-2*P,2)});
 y+=34;const bh=D.dc?250:190;R(P,y,W-2*P,bh,30,"#faf5ee");let by=y+62;fo(500,31);x.fillStyle="#3a2e26";x.fillText("수강료 합계",P+40,by);x.textAlign="right";x.fillText(wn(D.sum),W-P-40,by);x.textAlign="left";
 if(D.dc){by+=58;x.fillStyle="#c45a2a";x.fillText("할인",P+40,by);x.textAlign="right";x.fillText("−"+wn(D.dc),W-P-40,by);x.textAlign="left"}
 by+=34;x.fillStyle="#e6d8c6";x.fillRect(P+40,by,W-2*P-80,2);by+=72;fo(900,36);x.fillStyle="#2a1810";x.fillText("결제 금액",P+40,by);x.textAlign="right";fo(900,60);x.fillStyle="#b3741a";x.fillText(wn(D.fin),W-P-40,by+6);x.textAlign="left";
 y+=bh+52;fo(400,28);x.fillStyle="#6b5d52";x.fillText("결제 수단: "+(D.pay||"-"),P+8,y);x.textAlign="right";x.fillText("결제일: "+dt,W-P-8,y);x.textAlign="left";
 y+=96;x.textAlign="center";fo(800,36);x.fillStyle="#1d1410";x.fillText("위 금액을 정히 영수합니다.",W/2,y);x.textAlign="left";
 y+=56;x.fillStyle="#2a1810";x.fillRect(P,y,W-2*P,5);y+=70;const sy=y;
 fo(800,33);x.fillStyle="#2a1810";x.fillText("퍼스트바리스타제과제빵학원 부산점",P,y);y+=50;fo(400,27);x.fillStyle="#3a2e26";
 ["대표 박천기 · 사업자등록번호 255-85-02167","학원등록번호 제4764호","부산광역시 부산진구 신천대로50번길 79, 4층(부전동) · 051-711-8581"].forEach(l=>{x.fillText(l,P,y);y+=46});
 if(SEAL.complete&&SEAL.naturalWidth){x.save();x.translate(W-P-95,sy+60);x.rotate(-8*Math.PI/180);x.globalAlpha=.92;x.drawImage(SEAL,-95,-95,190,190);x.restore()}
 y+=40;x.fillStyle="#2a1810";x.fillRect(0,y,W,90);x.textAlign="center";fo(400,26);x.fillStyle="#e9dfd3";x.fillText("홈페이지 https://firstgj.kr/bs/",W/2,y+56);x.textAlign="left";y+=90;
 const o=document.createElement("canvas");o.width=W;o.height=y;o.getContext("2d").drawImage(cv,0,0);return o};
/* 영수증 문자 내용 */
window.rcSmsBody=function(D,toGuard,url){const nm=String(D.name||"").trim();
 return "[퍼스트바리스타제과제빵학원 부산점]\n\n"+(toGuard?nm+" 학생의\n수강 등록 영수증을 보내 드려요.":nm+"님,\n수강 등록 영수증을 보내 드려요.")+"\n\n등록해 주셔서 감사합니다.\n\n☎ 051-711-8581\nhttps://firstgj.kr/bs/\n\n환불 규정\nhttps://firstgj.kr/bs/refund.html"};
window.rcSmsHref=function(tel,body){return "sms:"+String(tel||"").replace(/\D/g,"")+(/iPhone|iPad|iPod/.test(navigator.userAgent)?"&":"?")+"body="+encodeURIComponent(body)};
/* 영수증 이미지 드라이브 보관 (2026-12-18): 관리자 화면을 열면 아직 이미지가 없는 영수증을 그대로 그려서 서버로 보내요.
   서버가 구글 드라이브 '영수증' 폴더(월별)에 PNG로 저장하고, 영수증발행 탭에 링크를 적어요. 지난 영수증도 같은 방식으로 채워요. */
window.rcSync=async function(API,k){
 if(!API||!k||window.__rcSyncing)return;window.__rcSyncing=1;
 try{
  await Promise.all([window.rcReady(),document.fonts.load('900 60px "Noto Sans KR"'),document.fonts.load('700 30px "Noto Sans KR"'),document.fonts.load('400 30px "Noto Sans KR"')].map(p=>p.catch(()=>{})));
  for(let round=0;round<10;round++){
   const j=await fetch(API,{method:"POST",body:JSON.stringify({a:"rcptpend",k:k})}).then(r=>r.json());
   if(!j||!j.ok||!Array.isArray(j.list)||!j.list.length)break;
   let done=0;
   for(const D of j.list){
    try{const png=window.rcDrawData(D).toDataURL("image/png").split(",")[1];
     const r=await fetch(API,{method:"POST",body:JSON.stringify({a:"rcptimg",k:k,t:D.t,png:png})}).then(r=>r.json());
     if(r&&r.ok)done++;else if(r&&r.stop)return}catch(_){}
   }
   if(!done)break;
  }
 }catch(_){}finally{window.__rcSyncing=0}
};
})();
