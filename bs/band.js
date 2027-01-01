/* 지점 색 띠 (2027-01-01 원장님): 관리자·직원·강사로 로그인한 기기에만 맨 위에 '○○점 관리 중' — 광주 노란색, 부산 파란색
   부산 색·이름은 tools/mkbs.py가 바꿔요. 손님·수강생·학부모 화면에는 보이지 않아요. */
(function(){
 var T="부산점 관리 중",BG="#1f7fd1",FG="#ffffff",H=document.documentElement,el=null;
 var HOME=/(^|\/)(index\.html)?$/.test(location.pathname);
 function L(k){try{return localStorage.getItem(k)||""}catch(_){return""}}
 function on(){if(window.GJDEMO)return false;if(L("gjstaff")==="1")return true;return !!L("gjat")&&(!HOME||L("gjadm")==="1")}
 var st=document.createElement("style");
 st.textContent="html{--bb:0px}html.bb{--bb:calc(30px + env(safe-area-inset-top,0px));padding-top:var(--bb)!important;scroll-padding-top:var(--bb)}"
 +"#bbar{position:fixed;top:0;left:0;right:0;height:var(--bb);box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);z-index:2147482000;display:flex;align-items:center;justify-content:center;background:"+BG+";color:"+FG+";font-weight:800;font-size:14px;line-height:1;letter-spacing:-.2px;pointer-events:none}"
 +"html.bb :is(.sh:not(#rvS,#fxS),.psh,.sheet,.fiw,.exw,.spdw,.ipguide,.jbm,.stmy,.pp,.dmbox,.rfx,.rqs,.attx,.asgw,.anPk,#gjSms,#gjSnd,#qkS,#asgS,#cafeOv,#cdqS,#gmSh,#rvW,#fxW,#rvPV){top:var(--bb)!important;max-height:calc(100dvh - var(--bb))}"
 +"@media print{#bbar{display:none}html.bb{padding-top:0!important}}";
 (document.head||H).appendChild(st);
 function go(){var s=on();H.classList.toggle("bb",s);if(s&&!el&&document.body){el=document.createElement("div");el.id="bbar";el.textContent=T;document.body.appendChild(el)}if(!s&&el){el.remove();el=null}}
 go();document.addEventListener("DOMContentLoaded",go);addEventListener("storage",go);addEventListener("hashchange",go);addEventListener("pageshow",go);setInterval(go,1500);
})();
